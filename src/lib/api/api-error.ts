import type { AxiosError } from "axios";

export interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
  meta?: Record<string, unknown>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly meta?: Record<string, unknown>;

  constructor(status: number, code: string, message: string, meta?: Record<string, unknown>) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.meta = meta;
  }
}

export function parseApiError(error: unknown): ApiError {
  if (error instanceof ApiError) {
    return error;
  }

  const axiosError = error as AxiosError<ApiErrorBody>;
  const status = axiosError.response?.status ?? 0;
  const body = axiosError.response?.data;

  if (body?.error) {
    return new ApiError(status, body.error.code, body.error.message, body.meta);
  }

  if (axiosError.message) {
    return new ApiError(status, "NETWORK_ERROR", axiosError.message);
  }

  return new ApiError(status, "UNKNOWN_ERROR", "An unexpected error occurred.");
}