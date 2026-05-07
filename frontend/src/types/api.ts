export type ApiErrorBody = {
  error?: {
    message?: string;
    code?: string;
    details?: unknown;
  };
  message?: string;
  code?: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;
  details?: unknown;

  constructor(message: string, status: number, code?: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export type Paginated<T> = {
  items: T[];
  total?: number;
};
