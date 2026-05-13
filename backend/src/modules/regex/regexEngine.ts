import { Worker } from 'node:worker_threads';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { env } from '../../config/env.js';
import { ApiError } from '../../shared/errors/apiError.js';
import { assertRegexPolicy } from './regexPolicy.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

type RegexWorkerResult =
  | { ok: true; results: boolean[] }
  | { ok: false; error: string };

export type ControlCase = {
  value: string;
  expectedMatch: boolean;
};

export type RegexEvaluation = {
  positiveMatchedCount: number;
  negativeCorrectCount: number;
  totalPositive: number;
  totalNegative: number;
  isSolved: boolean;
};

function getWorkerPath(): string {
  const isRunningFromDist = __dirname.includes(`${process.platform === 'win32' ? '\\' : '/'}dist${process.platform === 'win32' ? '\\' : '/'}`);
  return isRunningFromDist
    ? resolve(__dirname, './regexWorker.js')
    : resolve(__dirname, './regexWorker.ts');
}

function runRegexWorker(pattern: string, flags: string, values: string[]): Promise<boolean[]> {
  return new Promise((resolvePromise, rejectPromise) => {
    const workerPath = getWorkerPath();
    const worker = new Worker(workerPath, {
      workerData: { pattern, flags, values },
      execArgv: workerPath.endsWith('.ts') ? ['--import', 'tsx'] : []
    });

    const timeout = setTimeout(() => {
      worker.terminate().catch(() => undefined);
      rejectPromise(new ApiError(400, 'Regex evaluation timed out', 'REGEX_VALIDATION_ERROR'));
    }, env.regexTimeoutMs);

    worker.once('message', (message: RegexWorkerResult) => {
      clearTimeout(timeout);
      if (!message.ok) {
        rejectPromise(new ApiError(400, message.error, 'REGEX_VALIDATION_ERROR'));
        return;
      }
      resolvePromise(message.results);
    });

    worker.once('error', (error) => {
      clearTimeout(timeout);
      rejectPromise(error);
    });

    worker.once('exit', (code) => {
      if (code !== 0) {
        clearTimeout(timeout);
        rejectPromise(new ApiError(400, `Regex worker stopped with exit code ${code}`, 'REGEX_VALIDATION_ERROR'));
      }
    });
  });
}

export async function testRegex(pattern: string, flags: string, values: string[]): Promise<boolean[]> {
  assertRegexPolicy(pattern, flags);
  return runRegexWorker(pattern, flags, values);
}

export async function assertChallengeConsistency(input: {
  secretPattern: string;
  flags: string;
  positiveExample: string;
  negativeExample: string;
  positiveControls: string[];
  negativeControls: string[];
}): Promise<void> {
  const values = [
    input.positiveExample,
    input.negativeExample,
    ...input.positiveControls,
    ...input.negativeControls
  ];

  const results = await testRegex(input.secretPattern, input.flags, values);
  const positiveExampleMatches = results[0];
  const negativeExampleMatches = results[1];
  const positiveResults = results.slice(2, 2 + input.positiveControls.length);
  const negativeResults = results.slice(2 + input.positiveControls.length);

  if (!positiveExampleMatches) {
    throw new ApiError(400, 'Positive example must match the secret regex', 'REGEX_VALIDATION_ERROR');
  }

  if (negativeExampleMatches) {
    throw new ApiError(400, 'Negative example must not match the secret regex', 'REGEX_VALIDATION_ERROR');
  }

  if (positiveResults.some((result) => !result)) {
    throw new ApiError(400, 'Every positive control string must match the secret regex', 'REGEX_VALIDATION_ERROR');
  }

  if (negativeResults.some((result) => result)) {
    throw new ApiError(400, 'Every negative control string must not match the secret regex', 'REGEX_VALIDATION_ERROR');
  }
}

export async function evaluateAttempt(
  proposedPattern: string,
  flags: string,
  controlCases: ControlCase[]
): Promise<RegexEvaluation> {
  const values = controlCases.map((controlCase) => controlCase.value);
  const results = await testRegex(proposedPattern, flags, values);

  let positiveMatchedCount = 0;
  let negativeCorrectCount = 0;
  let totalPositive = 0;
  let totalNegative = 0;

  for (let i = 0; i < controlCases.length; i += 1) {
    const expected = controlCases[i].expectedMatch;
    const actual = results[i];

    if (expected) {
      totalPositive += 1;
      if (actual) positiveMatchedCount += 1;
    } else {
      totalNegative += 1;
      if (!actual) negativeCorrectCount += 1;
    }
  }

  return {
    positiveMatchedCount,
    negativeCorrectCount,
    totalPositive,
    totalNegative,
    isSolved: positiveMatchedCount === totalPositive && negativeCorrectCount === totalNegative
  };
}
