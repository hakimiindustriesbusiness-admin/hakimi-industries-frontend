import { z } from "zod";
import { combinePhone } from "@/lib/utils/phone";

const objectIdSchema = z.string().regex(/^[a-f\d]{24}$/i, "Invalid role identifier.");

const personNameSchema = z
  .string()
  .trim()
  .min(2, "Must be at least 2 characters.")
  .max(200, "Must be at most 200 characters.");

/** Format only after `@`; required / incomplete-address checks run on submit (see applyEmailSubmitValidation). */
const emailSchema = z
  .string()
  .trim()
  .max(254, "Email must be at most 254 characters.")
  .superRefine((value, ctx) => {
    if (!value || !value.includes("@")) {
      return;
    }
    if (!z.string().email().safeParse(value).success) {
      ctx.addIssue({
        code: "custom",
        message: "Enter a valid email address.",
      });
    }
  });

const uploadedProfileImageSchema = z.object({
  key: z.string().min(1),
  url: z.string().min(1),
});

export const createProfileImageSchema = uploadedProfileImageSchema
  .nullable()
  .refine((value) => value !== null, { message: "Profile photo is required." });

export const optionalProfileImageSchema = z.union([uploadedProfileImageSchema, z.null()]);

const phoneCountryCodeSchema = z.string().trim().min(2, "Country code is required.");

const phoneNationalSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required.")
  .refine(
    (value) => {
      const digits = value.replace(/\D/g, "");
      return digits.length >= 1 && digits.length <= 10 && /^\d+$/.test(digits);
    },
    { message: "Enter up to 10 digits (numbers only)." }
  );

function phoneFieldsRefine(
  data: { phoneCountryCode: string; phoneNumber: string },
  ctx: z.RefinementCtx
) {
  const digits = data.phoneNumber.replace(/\D/g, "");
  if (digits.length > 10) {
    ctx.addIssue({
      code: "custom",
      message: "Phone number must be at most 10 digits.",
      path: ["phoneNumber"],
    });
    return;
  }
  const combined = combinePhone(data.phoneCountryCode, data.phoneNumber);
  if (!/^\+[\d]{2,15}$/.test(combined.replace(/\s/g, ""))) {
    ctx.addIssue({
      code: "custom",
      message: "Enter a valid phone number.",
      path: ["phoneNumber"],
    });
  }
}

export const createUserFormSchema = z
  .object({
    firstName: personNameSchema,
    lastName: personNameSchema,
    email: emailSchema,
    roleId: objectIdSchema,
    phoneCountryCode: phoneCountryCodeSchema,
    phoneNumber: phoneNationalSchema,
    profileImage: createProfileImageSchema,
  })
  .superRefine(phoneFieldsRefine);

export type CreateUserFormValues = z.input<typeof createUserFormSchema>;

export const updateUserFormSchema = z
  .object({
    firstName: personNameSchema,
    lastName: personNameSchema,
    phoneCountryCode: phoneCountryCodeSchema,
    phoneNumber: phoneNationalSchema,
    profileImage: optionalProfileImageSchema,
  })
  .superRefine(phoneFieldsRefine);

export type UpdateUserFormValues = z.input<typeof updateUserFormSchema>;

type EmailFieldSetError = (name: "email", error: { type: "manual"; message: string }) => void;

/** Required + incomplete address (no `@`) — run on submit; keeps onChange quiet until then. */
export function applyEmailSubmitValidation(email: string, setError: EmailFieldSetError): boolean {
  const trimmed = email.trim();
  if (!trimmed) {
    setError("email", { type: "manual", message: "Email is required." });
    return false;
  }
  if (!trimmed.includes("@")) {
    setError("email", { type: "manual", message: "Enter a valid email address." });
    return false;
  }
  return true;
}

export function phoneNumberPayloadFromForm(fields: {
  phoneCountryCode: string;
  phoneNumber: string;
}): string {
  return combinePhone(fields.phoneCountryCode, fields.phoneNumber);
}