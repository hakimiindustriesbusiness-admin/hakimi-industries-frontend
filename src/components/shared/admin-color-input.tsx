"use client";

import { Input } from "@/components/ui/input";
import { hexToColorPickerValue, isWebsiteMediaHexColor } from "@/lib/utils/hex-color";
import { cn } from "@/lib/utils/cn";

interface AdminColorInputProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  className?: string;
  /** Allow typing `inherit` in the hex field (title/subtitle colours). */
  allowInherit?: boolean;
  "aria-label"?: string;
}

export function AdminColorInput({
  value,
  onChange,
  disabled,
  className,
  allowInherit,
  "aria-label": ariaLabel,
}: AdminColorInputProps) {
  const pickerDisabled = disabled || (allowInherit && value.trim() === "inherit");
  const pickerValue = hexToColorPickerValue(value);

  return (
    <div className={cn("admin-color-input", className)}>
      <input
        type="color"
        className="admin-color-input__picker"
        value={pickerValue}
        disabled={pickerDisabled}
        aria-label={ariaLabel ? `${ariaLabel} swatch` : "Colour swatch"}
        onChange={(event) => onChange(event.target.value.toLowerCase())}
      />
      <Input
        className="admin-color-input__hex"
        value={value}
        disabled={disabled}
        spellCheck={false}
        autoComplete="off"
        placeholder={allowInherit ? "#ffffff or inherit" : "#ffffff"}
        aria-label={ariaLabel ? `${ariaLabel} hex` : "Colour hex"}
        onChange={(event) => onChange(event.target.value)}
        onBlur={(event) => {
          const next = event.target.value.trim();
          if (!next) return;
          if (allowInherit && next === "inherit") {
            onChange("inherit");
            return;
          }
          if (isWebsiteMediaHexColor(next)) {
            onChange(next.startsWith("#") ? next.toLowerCase() : next);
          }
        }}
      />
    </div>
  );
}