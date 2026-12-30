"use client";

import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import {
  DECIMAL_INPUT_PATTERN,
  parseDecimalInput,
} from "@/features/admin/sales/quotations/components/quotation-line-pricing-fields";

export function QuotationUnitPriceField({
  unitPriceInput,
  onUnitPriceInputChange,
  onUnitPriceChange,
  disabled,
  required = false,
  fullWidth = false,
}: {
  unitPriceInput: string;
  onUnitPriceInputChange: (value: string) => void;
  onUnitPriceChange: (amount: number) => void;
  disabled?: boolean;
  required?: boolean;
  fullWidth?: boolean;
}) {
  return (
    <FormField
      label="Quotation price (per unit)"
      required={required}
      className={fullWidth ? "admin-record-form-span-full" : undefined}
    >
      <Input
        type="text"
        inputMode="decimal"
        disabled={disabled}
        placeholder="e.g. 1250.50"
        value={unitPriceInput}
        onChange={(event) => {
          const raw = event.target.value;
          if (!DECIMAL_INPUT_PATTERN.test(raw)) return;
          onUnitPriceInputChange(raw);
          const amount = parseDecimalInput(raw);
          onUnitPriceChange(amount ?? 0);
        }}
      />
    </FormField>
  );
}