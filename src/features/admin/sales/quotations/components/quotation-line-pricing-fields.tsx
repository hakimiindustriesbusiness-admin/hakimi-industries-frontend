"use client";

import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import type { QuotationLineItemFormValues } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { QuotationDiscountTypeControl } from "@/features/admin/sales/quotations/components/quotation-discount-type-control";
import { QuotationLinePanelSectionHead } from "@/features/admin/sales/quotations/components/quotation-line-panel-headings";
import { QuotationPriceGstBasisControl } from "@/features/admin/sales/quotations/components/quotation-price-gst-basis-control";
import {
  PRODUCT_GST_VALUE_MAX,
  PRODUCT_GST_VALUE_MIN,
} from "@/lib/constants/product-catalog.constants";

export { QUOTATION_DISCOUNT_TYPE_OPTIONS } from "@/features/admin/sales/quotations/components/quotation-discount-type-control";

export type LinePricingDraft = {
  unitPrice: number;
  priceIncludesGst: boolean;
  discountType: QuotationLineItemFormValues["discountType"];
  discountValue: number;
  hsnCode: string;
  gstApplicable: boolean;
  gstValue: number;
};

export const EMPTY_LINE_PRICING_DRAFT: LinePricingDraft = {
  unitPrice: 0,
  priceIncludesGst: false,
  discountType: "none",
  discountValue: 0,
  hsnCode: "",
  gstApplicable: true,
  gstValue: 18,
};

export const DECIMAL_INPUT_PATTERN = /^\d*\.?\d*$/;

export function numberToDecimalInput(value: number): string {
  if (!Number.isFinite(value) || value <= 0) return "";
  return String(value);
}

export function parseDecimalInput(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === ".") return null;
  const amount = Number.parseFloat(trimmed);
  if (!Number.isFinite(amount) || amount < 0) return null;
  return amount;
}

export function lineItemToPricingDraft(
  row: Pick<
    QuotationLineItemFormValues,
  | "unitPrice"
  | "priceIncludesGst"
  | "discountType"
  | "discountValue"
  | "hsnCode"
  | "gstApplicable"
  | "gstValue"
  >
): LinePricingDraft {
  return {
    unitPrice: row.unitPrice ?? 0,
    priceIncludesGst: row.priceIncludesGst ?? false,
    discountType: row.discountType ?? "none",
    discountValue: row.discountValue ?? 0,
    hsnCode: row.hsnCode ?? "",
    gstApplicable: row.gstApplicable ?? true,
    gstValue: row.gstValue ?? 0,
  };
}

export function QuotationLineDiscountAndGstFields({
  draft,
  discountValueInput,
  onDraftChange,
  onDiscountValueInputChange,
  disabled,
  fieldIdPrefix,
}: {
  draft: LinePricingDraft;
  discountValueInput: string;
  onDraftChange: (patch: Partial<LinePricingDraft>) => void;
  onDiscountValueInputChange: (value: string) => void;
  disabled?: boolean;
  fieldIdPrefix: string;
}) {
  const patchDraft = (patch: Partial<LinePricingDraft>) => onDraftChange(patch);

  return (
    <>
      <section
        className="admin-quotation-line-pricing-panel__section"
        aria-labelledby={`${fieldIdPrefix}-discount`}
      >
        <QuotationLinePanelSectionHead id={`${fieldIdPrefix}-discount`} title="Discount" />
        <AdminRecordFormGrid>
          <FormField label="Discount type" className="admin-record-form-span-full">
            <QuotationDiscountTypeControl
              inputName={`${fieldIdPrefix}-discount-type`}
              disabled={disabled}
              value={draft.discountType}
              onChange={(nextType) => {
                if (nextType === "none") {
                  onDiscountValueInputChange("");
                }
                patchDraft({
                  discountType: nextType,
                  discountValue: nextType === "none" ? 0 : draft.discountValue,
                });
              }}
            />
          </FormField>

          {draft.discountType !== "none" ? (
            <FormField
              label={draft.discountType === "percentage" ? "Discount (%)" : "Discount amount (₹)"}
            >
              <Input
                type="text"
                inputMode="decimal"
                disabled={disabled}
                placeholder={draft.discountType === "percentage" ? "e.g. 10.5" : "e.g. 150.25"}
                value={discountValueInput}
                onChange={(event) => {
                  const raw = event.target.value;
                  if (!DECIMAL_INPUT_PATTERN.test(raw)) return;
                  onDiscountValueInputChange(raw);
                  const value = parseDecimalInput(raw);
                  patchDraft({ discountValue: value ?? 0 });
                }}
              />
            </FormField>
          ) : null}
        </AdminRecordFormGrid>
      </section>

      <section
        className="admin-quotation-line-pricing-panel__section admin-quotation-line-pricing-panel__section--gst"
        aria-labelledby={`${fieldIdPrefix}-gst`}
      >
        <QuotationLinePanelSectionHead id={`${fieldIdPrefix}-gst`} title="GST information" />
        <AdminRecordFormGrid>
          <FormField label="GST applicable" className="admin-record-form-span-full">
            <Switch
              checked={draft.gstApplicable}
              disabled={disabled}
              onCheckedChange={(checked) => patchDraft({ gstApplicable: checked })}
              label={
                draft.gstApplicable
                  ? "GST applies to this line"
                  : "GST does not apply to this line"
              }
            />
          </FormField>

          <FormField label="HSN code">
            <Input
              maxLength={20}
              disabled={disabled || !draft.gstApplicable}
              value={draft.hsnCode}
              onChange={(event) => patchDraft({ hsnCode: event.target.value })}
            />
          </FormField>

          <FormField label="GST rate (%)" required={draft.gstApplicable}>
            <Input
              type="number"
              min={PRODUCT_GST_VALUE_MIN}
              max={PRODUCT_GST_VALUE_MAX}
              step="any"
              disabled={disabled || !draft.gstApplicable}
              value={draft.gstApplicable ? String(draft.gstValue) : ""}
              onChange={(event) => {
                const value = Number.parseFloat(event.target.value);
                patchDraft({
                  gstValue: Number.isFinite(value) && value >= 0 ? value : 0,
                });
              }}
            />
          </FormField>

          <FormField label="Unit price is" className="admin-record-form-span-full">
            <QuotationPriceGstBasisControl
              inputName={`${fieldIdPrefix}-price-gst`}
              disabled={disabled}
              priceIncludesGst={draft.priceIncludesGst}
              onChange={(priceIncludesGst) => patchDraft({ priceIncludesGst })}
            />
          </FormField>
        </AdminRecordFormGrid>
      </section>
    </>
  );
}

/** @deprecated Use QuotationLineDiscountAndGstFields */
export const QuotationLinePricingFields = QuotationLineDiscountAndGstFields;