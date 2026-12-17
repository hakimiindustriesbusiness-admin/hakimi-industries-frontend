/**
 * Session is carried by HttpOnly cookies set by the API on login.
 * The frontend never reads or stores JWT access or refresh tokens.
 */

export const authSessionPolicy = {
  storage: "cookie-only" as const,
  tokenLocalStorage: false,
  tokenSessionStorage: false,
};