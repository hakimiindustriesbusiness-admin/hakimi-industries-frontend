import { AUTH_ERROR_CODES } from "@/lib/constants/auth.constants";
import { ApiError } from "@/lib/api/api-error";

export function isPasswordChangeRequiredError(error: unknown): boolean {
  return (
    error instanceof ApiError && error.code === AUTH_ERROR_CODES.PASSWORD_CHANGE_REQUIRED
  );
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401;
}

export function getUserDisplayName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`.trim();
}

export function getUserInitials(firstName: string, lastName: string): string {
  const a = firstName?.[0] ?? "";
  const b = lastName?.[0] ?? "";
  return `${a}${b}`.toUpperCase() || "?";
}