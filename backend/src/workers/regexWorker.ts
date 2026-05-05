import { parentPort, workerData } from 'node:worker_threads';

type WorkerInput = {
  pattern: string;
  flags: string;
  values: string[];
};

const input = workerData as WorkerInput;

try {
  const regex = new RegExp(input.pattern, input.flags);
  const results = input.values.map((value) => regex.test(value));
  parentPort?.postMessage({ ok: true, results });
} catch (error) {
  parentPort?.postMessage({
    ok: false,
    error: error instanceof Error ? error.message : 'Regex execution failed'
  });
}
