export const CSRF_COOKIE_NAME = "hi_csrf_token";
export const CSRF_HEADER_NAME = "x-csrf-token";

export const AUTH_ERROR_CODES = {
  PASSWORD_CHANGE_REQUIRED: "PASSWORD_CHANGE_REQUIRED",
  UNAUTHORIZED: "UNAUTHORIZED",
  SESSION_EXPIRED: "SESSION_EXPIRED",
} as const;

export const PASSWORD_MIN = 8;
export const PASSWORD_MAX = 128;
export const PASSWORD_SPECIAL_CHARS = "@#$%&*!";