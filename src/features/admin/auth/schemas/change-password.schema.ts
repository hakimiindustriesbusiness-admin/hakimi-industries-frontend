import { z } from "zod";
import { passwordWithConfirmationSchema } from "@/lib/validations/password.validation";

export const firstLoginChangePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
  })
  .and(passwordWithConfirmationSchema);

export type FirstLoginChangePasswordFormValues = z.infer<
  typeof firstLoginChangePasswordFormSchema
>;

export const changePasswordFormSchema = z
  .object({
    currentPassword: z.string().min(1, "Current password is required."),
  })
  .and(passwordWithConfirmationSchema);

export type ChangePasswordFormValues = z.infer<typeof changePasswordFormSchema>;