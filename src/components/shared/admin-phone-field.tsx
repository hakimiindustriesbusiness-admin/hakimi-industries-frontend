"use client";

import { forwardRef } from "react";
import type {
  Control,
  FieldErrors,
  FieldPath,
  FieldValues,
  UseFormSetValue,
} from "react-hook-form";
import { useWatch } from "react-hook-form";
import { FormField } from "@/components/ui/form-field";
import {
  DEFAULT_PHONE_COUNTRY_CODE,
  PHONE_COUNTRY_CODE_OPTIONS,
} from "@/lib/constants/phone-country-codes.constants";
import { cn } from "@/lib/utils/cn";
import { AdminDropdownSelect } from "@/components/shared/admin-dropdown";

export interface AdminPhoneInputProps {
  countryCode: string;
  nationalNumber: string;
  onCountryCodeChange: (value: string) => void;
  onNationalNumberChange: (value: string) => void;
  hasError?: boolean;
  countryCodeName?: string;
  nationalNumberName?: string;
  disabled?: boolean;
  className?: string;
  /** When set, shows a fixed dial code (no country dropdown). */
  fixedCountryCode?: string;
}

/** Single bordered phone control: country code + number. */
export const AdminPhoneInput = forwardRef<HTMLInputElement, AdminPhoneInputProps>(
  (
    {
      countryCode,
      nationalNumber,
      onCountryCodeChange,
      onNationalNumberChange,
      hasError,
      countryCodeName,
      nationalNumberName,
      disabled,
      className,
      fixedCountryCode,
    },
    ref
  ) => {
    return (
      <div
        className={cn(
          "admin-phone-field",
          hasError && "admin-phone-field--error",
          disabled && "admin-phone-field--disabled",
          className
        )}
      >
        {fixedCountryCode ? (
          <span className="admin-phone-field__code-fixed" aria-hidden>
            {fixedCountryCode}
          </span>
        ) : (
          <AdminDropdownSelect
            name={countryCodeName}
            className="admin-dropdown--compact admin-phone-field__code-dropdown"
            options={PHONE_COUNTRY_CODE_OPTIONS}
            value={countryCode}
            onChange={(event) => onCountryCodeChange(event.target.value)}
            disabled={disabled}
            aria-label="Country code"
            hasError={hasError}
          />
        )}
        <input
          ref={ref}
          name={nationalNumberName}
          type="tel"
          autoComplete="tel-national"
          placeholder="Phone number"
          className="admin-phone-field__number"
          value={nationalNumber}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "").slice(0, 10);
            onNationalNumberChange(digits);
          }}
          maxLength={10}
          inputMode="numeric"
          pattern="[0-9]*"
          disabled={disabled}
          aria-invalid={hasError || undefined}
        />
      </div>
    );
  }
);

AdminPhoneInput.displayName = "AdminPhoneInput";

type AdminPhoneFormFieldProps<T extends FieldValues> = {
  control: Control<T>;
  setValue: UseFormSetValue<T>;
  errors: FieldErrors<T>;
  countryCodeName: FieldPath<T>;
  nationalNumberName: FieldPath<T>;
  label?: string;
  required?: boolean;
  className?: string;
  disabled?: boolean;
  fixedCountryCode?: string;
};

function phoneFieldError<T extends FieldValues>(
  errors: FieldErrors<T>,
  countryCodeName: FieldPath<T>,
  nationalNumberName: FieldPath<T>
): string | undefined {
  const national = errors[nationalNumberName]?.message;
  const country = errors[countryCodeName]?.message;
  if (typeof national === "string") return national;
  if (typeof country === "string") return country;
  return undefined;
}

/** Form label + unified phone control (use on every admin phone field). */
export function AdminPhoneFormField<T extends FieldValues>({
  control,
  setValue,
  errors,
  countryCodeName,
  nationalNumberName,
  label = "Phone number",
  required,
  className,
  disabled,
  fixedCountryCode,
}: AdminPhoneFormFieldProps<T>) {
  const countryCode = useWatch({ control, name: countryCodeName });
  const nationalNumber = useWatch({ control, name: nationalNumberName });
  const fieldError = phoneFieldError(errors, countryCodeName, nationalNumberName);

  return (
    <FormField className={className} label={label} error={fieldError} required={required}>
      <AdminPhoneInput
        countryCode={
          fixedCountryCode ?? ((countryCode as string) || DEFAULT_PHONE_COUNTRY_CODE)
        }
        nationalNumber={(nationalNumber as string) ?? ""}
        fixedCountryCode={fixedCountryCode}
        onCountryCodeChange={(value) =>
          setValue(countryCodeName, value as never, { shouldValidate: true, shouldDirty: true })
        }
        onNationalNumberChange={(value) =>
          setValue(nationalNumberName, value as never, { shouldValidate: true, shouldDirty: true })
        }
        hasError={Boolean(fieldError)}
        disabled={disabled}
      />
    </FormField>
  );
}