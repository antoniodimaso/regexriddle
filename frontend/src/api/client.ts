import { ApiError, type ApiErrorBody } from "../types/api";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, "") ?? "http://localhost:3000/api";

type RequestOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
  isFormData?: boolean;
  skipCsrf?: boolean;
};

const CSRF_HEADER_NAME = "X-CSRF-Token";
const UNSAFE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

let csrfToken: string | null = null;

function isUnsafeMethod(method?: string) {
  return UNSAFE_METHODS.has((method ?? "GET").toUpperCase());
}

function buildHeaders(body: unknown, isFormData?: boolean, headers?: HeadersInit): HeadersInit {
  if (isFormData) {
    return headers ?? {};
  }

  if (body === undefined || body === null) {
    return {
      Accept: "application/json",
      ...(headers ?? {})
    };
  }

  return {
    Accept: "application/json",
    "Content-Type": "application/json",
    ...(headers ?? {})
  };
}

async function parseResponse(response: Response): Promise<unknown> {
  const contentType = response.headers.get("content-type") ?? "";

  if (response.status === 204) {
    return null;
  }

  if (contentType.includes("application/json")) {
    return response.json();
  }

  return response.text();
}

async function fetchCsrfToken() {
  if (csrfToken) {
    return csrfToken;
  }

  const response = await fetch(`${API_BASE_URL}/auth/csrf`, {
    credentials: "include",
    headers: { Accept: "application/json" }
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    const maybeError = data as ApiErrorBody;
    const message =
      maybeError?.error?.message ?? maybeError?.message ?? `Request failed with status ${response.status}`;
    const code = maybeError?.error?.code ?? maybeError?.code;
    throw new ApiError(message, response.status, code, maybeError?.error?.details);
  }

  csrfToken = (data as { csrfToken: string }).csrfToken;
  return csrfToken;
}

export function clearCsrfToken() {
  csrfToken = null;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, isFormData, headers, skipCsrf, ...rest } = options;
  const method = rest.method ?? "GET";
  const requestHeaders = new Headers(buildHeaders(body, isFormData, headers));

  if (!skipCsrf && isUnsafeMethod(method)) {
    requestHeaders.set(CSRF_HEADER_NAME, await fetchCsrfToken());
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
    ...rest,
    method,
    headers: requestHeaders,
    body: body === undefined || body === null ? undefined : isFormData ? (body as BodyInit) : JSON.stringify(body)
  });

  const data = await parseResponse(response);

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      clearCsrfToken();
    }

    const maybeError = data as ApiErrorBody;
    const message =
      maybeError?.error?.message ?? maybeError?.message ?? `Request failed with status ${response.status}`;
    const code = maybeError?.error?.code ?? maybeError?.code;
    throw new ApiError(message, response.status, code, maybeError?.error?.details);
  }

  return data as T;
}

const API_LOCAL_ASSET_PREFIX = "/uploads/avatars/";

export function getApiAssetUrl(path?: string | null): string | null {
  if (!path) return null;

  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  if (!normalizedPath.startsWith(API_LOCAL_ASSET_PREFIX)) {
    return null;
  }

  const apiRoot = API_BASE_URL.replace(/\/api$/, "");
  return `${apiRoot}${normalizedPath}`;
}

export function toUserMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case "AUTH_REQUIRED":
        return "Please log in to continue.";
      case "CSRF_TOKEN_INVALID":
        return "Your security token expired. Please retry the action.";
      case "VALIDATION_ERROR":
        return "Please check the form data and try again.";
      case "RATE_LIMITED":
        return "Too many requests. Try again later.";
      case "CHALLENGE_ALREADY_SOLVED":
        return "You already solved this riddle.";
      case "CANNOT_SOLVE_OWN_CHALLENGE":
        return "You cannot solve your own riddle.";
      case "ATTEMPT_LIMIT_REACHED":
        return "Game over! You have run out of attempts.";
      case "CHALLENGE_DAILY_LIMIT_REACHED":
        return error.message;
      case "CHALLENGE_DELETE_FORBIDDEN":
        return "Only the author can delete this riddle.";
      case "CHALLENGE_NOT_FOUND":
        return "Challenge not found.";
      case "USER_NOT_FOUND":
        return "User not found.";
      case "INVALID_CREDENTIALS":
        return "Invalid email, username or password.";
      case "UPLOAD_ERROR":
        return "The avatar file is not valid. Please upload a JPEG, PNG or WebP image.";
      case "REGEX_VALIDATION_ERROR":
        return error.message;
      default:
        return error.message;
    }
  }

  if (error instanceof Error) return error.message;
  return "Unexpected error. Please try again.";
}
