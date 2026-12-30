import { z } from "zod";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";

const mongoIdRegex = /^[a-f\d]{24}$/i;

const contactNameSchema = z
  .string()
  .trim()
  .min(1, "Contact name is required.")
  .max(200, "Contact name cannot exceed 200 characters.");

const phoneCountryCodeSchema = z.literal(DEFAULT_PHONE_COUNTRY_CODE);

const phoneNationalNumberSchema = z
  .string()
  .trim()
  .min(1, "Phone number is required.")
  .refine((value) => {
    const digits = value.replace(/\D/g, "");
    return digits.length >= 6 && digits.length <= 15;
  }, "Enter a valid phone number.");

const emailSchema = z
  .string()
  .trim()
  .email("Enter a valid email address.")
  .max(254, "Email cannot exceed 254 characters.")
  .optional()
  .or(z.literal(""));

const businessCategoryIdSchema = z
  .string()
  .min(1, "Business category is required.")
  .regex(mongoIdRegex, "Select a valid business category.");

const statusSchema = z.enum(["active", "inactive"], {
  message: "Select a status.",
});

export const businessContactFormSchema = z.object({
  name: contactNameSchema,
  phoneCountryCode: phoneCountryCodeSchema,
  phoneNationalNumber: phoneNationalNumberSchema,
  businessCategoryId: businessCategoryIdSchema,
  email: emailSchema,
  status: statusSchema,
});

export type BusinessContactFormValues = z.input<typeof businessContactFormSchema>;
export type BusinessContactFormOutput = z.output<typeof businessContactFormSchema>;