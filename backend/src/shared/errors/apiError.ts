export type ApiErrorCode =
  | 'API_ERROR'
  | 'AUTH_REQUIRED'
  | 'CSRF_TOKEN_INVALID'
  | 'INVALID_CREDENTIALS'
  | 'NOT_FOUND'
  | 'RATE_LIMITED'
  | 'RESOURCE_ALREADY_EXISTS'
  | 'UPLOAD_ERROR'
  | 'USER_NOT_FOUND'
  | 'CHALLENGE_NOT_FOUND'
  | 'CANNOT_SOLVE_OWN_CHALLENGE'
  | 'CHALLENGE_ALREADY_SOLVED'
  | 'CHALLENGE_DAILY_LIMIT_REACHED'
  | 'CHALLENGE_DELETE_FORBIDDEN'
  | 'ATTEMPT_LIMIT_REACHED'
  | 'REGEX_VALIDATION_ERROR';

export class ApiError extends Error {
  public readonly statusCode: number;
  public readonly code: ApiErrorCode;
  public readonly details?: unknown;

  constructor(statusCode: number, message: string, code: ApiErrorCode = 'API_ERROR', details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}
