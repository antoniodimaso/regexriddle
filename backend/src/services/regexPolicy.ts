import safeRegex from 'safe-regex2';
import { ApiError } from '../utils/apiError.js';

const MAX_PATTERN_LENGTH = 120;
const ALLOWED_FLAGS = /^[imu]*$/;

export function assertRegexPolicy(pattern: string, flags = ''): void {
  if (pattern.length > MAX_PATTERN_LENGTH) {
    throw new ApiError(400, `Regex pattern cannot exceed ${MAX_PATTERN_LENGTH} characters`);
  }

  if (!ALLOWED_FLAGS.test(flags)) {
    throw new ApiError(400, 'Only i, m, u regex flags are allowed');
  }

  try {
    new RegExp(pattern, flags);
  } catch {
    throw new ApiError(400, 'Invalid regular expression syntax');
  }

  if (!safeRegex(pattern)) {
    throw new ApiError(400, 'Potentially unsafe regular expression rejected');
  }
}
