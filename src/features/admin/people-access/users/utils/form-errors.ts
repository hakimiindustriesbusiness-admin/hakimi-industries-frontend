import type { FieldErrors } from "react-hook-form";
import type { CreateUserFormValues } from "@/features/admin/people-access/users/schemas/user.schema";

export function profileImageFieldError(
  errors: FieldErrors<CreateUserFormValues> | FieldErrors<{ profileImage?: unknown }>
): string | undefined {
  const err = errors.profileImage;
  if (!err) {
    return undefined;
  }
  if (typeof err.message === "string") {
    return err.message;
  }
  return undefined;
}