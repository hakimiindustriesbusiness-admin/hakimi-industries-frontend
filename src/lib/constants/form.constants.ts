/** React Hook Form options for admin create/edit screens (Zod only — no native browser validation). */
export const adminFormValidation = {
  mode: "onChange" as const,
  reValidateMode: "onChange" as const,
};