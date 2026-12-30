"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import {
  QuotationLineDiscountAndGstFields,
  lineItemToPricingDraft,
  numberToDecimalInput,
  parseDecimalInput,
  type LinePricingDraft,
} from "@/features/admin/sales/quotations/components/quotation-line-pricing-fields";
import { QuotationUnitPriceField } from "@/features/admin/sales/quotations/components/quotation-unit-price-field";
import {
  quotationLineFieldToValues,
  type QuotationFormValues,
} from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import {
  QuotationLinePanelMainHead,
  QuotationLinePanelSectionHead,
} from "@/features/admin/sales/quotations/components/quotation-line-panel-headings";
import {
  resolveQuotationLineLabels,
  type QuotationLineRowLabels,
} from "@/features/admin/sales/quotations/utils/quotation-enquiry-import";
import type { FieldArrayWithId, UseFieldArrayUpdate } from "react-hook-form";

const FIELD_ID_PREFIX = "quotation-line";

type QuotationField = FieldArrayWithId<QuotationFormValues, "items", "id">;

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <FormField label={label}>
      <Input disabled readOnly value={value} className="admin-input--readonly" />
    </FormField>
  );
}

export function QuotationLinePricingPanel({
  fields,
  rowLabels,
  selectedLineId,
  onClose,
  update,
  disabled,
}: {
  fields: QuotationField[];
  rowLabels: Record<string, QuotationLineRowLabels>;
  selectedLineId: string | null;
  onClose: () => void;
  update: UseFieldArrayUpdate<QuotationFormValues, "items">;
  disabled?: boolean;
}) {
  const selectedIndex = useMemo(
    () => (selectedLineId ? fields.findIndex((field) => field.id === selectedLineId) : -1),
    [fields, selectedLineId]
  );

  const row = selectedIndex >= 0 ? fields[selectedIndex] : null;
  const labels = row ? resolveQuotationLineLabels(row, rowLabels, row.id) : {};
  const [draft, setDraft] = useState<LinePricingDraft | null>(null);
  const [unitPriceInput, setUnitPriceInput] = useState("");
  const [discountValueInput, setDiscountValueInput] = useState("");

  const productQuery = useQuery({
    queryKey: ["products", row?.productId, "quotation-line-gst"],
    queryFn: () => productsService.getById(row!.productId!),
    enabled: Boolean(row?.itemType === "catalog" && row.productId),
  });

  useEffect(() => {
    if (!row || !selectedLineId) {
      setDraft(null);
      setUnitPriceInput("");
      setDiscountValueInput("");
      return;
    }
    const nextDraft = lineItemToPricingDraft(row);
    setDraft(nextDraft);
    setUnitPriceInput(numberToDecimalInput(nextDraft.unitPrice));
    setDiscountValueInput(
      nextDraft.discountType !== "none" && nextDraft.discountValue > 0
        ? String(nextDraft.discountValue)
        : ""
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reload when switching lines only
  }, [selectedLineId]);

  const gstSyncedRowRef = useRef<string | null>(null);

  useEffect(() => {
    gstSyncedRowRef.current = null;
  }, [selectedLineId]);

  useEffect(() => {
    if (!row || !selectedLineId || row.itemType !== "catalog" || !productQuery.data?.data) return;
    if (gstSyncedRowRef.current === selectedLineId) return;
    const product = productQuery.data.data;
    gstSyncedRowRef.current = selectedLineId;
    const keepExistingGst = Boolean(row.hsnCode?.trim()) && row.unitPrice > 0;
    if (keepExistingGst) return;
    setDraft((current) =>
      current
        ? {
            ...current,
            hsnCode: product.hsnCode ?? current.hsnCode,
            gstApplicable: product.gstApplicable,
            gstValue: product.gstValue,
          }
        : current
    );
  }, [productQuery.data?.data, row, selectedLineId]);

  const patchDraft = (patch: Partial<LinePricingDraft>) => {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  };

  const handleSave = () => {
    if (selectedIndex < 0 || !row || !draft) return;
    const unitPrice = parseDecimalInput(unitPriceInput) ?? draft.unitPrice;
    const discountValue =
      draft.discountType === "none"
        ? 0
        : (parseDecimalInput(discountValueInput) ?? draft.discountValue);
    if (unitPrice < 0 || !Number.isFinite(unitPrice)) return;
    if (draft.discountType === "percentage" && discountValue > 100) return;

    const base = quotationLineFieldToValues(row);
    update(selectedIndex, {
      ...base,
      unitPrice,
      priceIncludesGst: draft.priceIncludesGst,
      discountType: draft.discountType,
      discountValue,
      hsnCode: draft.hsnCode,
      gstApplicable: draft.gstApplicable,
      gstType: "percentage",
      gstValue: draft.gstApplicable ? draft.gstValue : 0,
    });
    setUnitPriceInput(numberToDecimalInput(unitPrice));
    setDiscountValueInput(
      draft.discountType !== "none" && discountValue > 0 ? String(discountValue) : ""
    );
    setDraft((current) =>
      current
        ? {
            ...current,
            unitPrice,
            discountValue,
          }
        : current
    );
  };

  const handleCancel = () => {
    if (selectedIndex >= 0 && fields[selectedIndex]) {
      const nextDraft = lineItemToPricingDraft(fields[selectedIndex]);
      setDraft(nextDraft);
      setUnitPriceInput(numberToDecimalInput(nextDraft.unitPrice));
      setDiscountValueInput(
        nextDraft.discountType !== "none" && nextDraft.discountValue > 0
          ? String(nextDraft.discountValue)
        : ""
      );
    }
    onClose();
  };

  const resolvedUnitPrice = parseDecimalInput(unitPriceInput) ?? draft?.unitPrice ?? 0;
  const resolvedDiscountValue =
    draft?.discountType === "none"
      ? 0
      : (parseDecimalInput(discountValueInput) ?? draft?.discountValue ?? 0);

  if (fields.length === 0 || !row || !draft) return null;

  const isManual = row.itemType === "manual";
  const productDetailValues = {
    category: isManual ? "Manual" : labels.category ?? "—",
    subcategory: isManual ? "—" : labels.subcategory ?? "—",
    product: isManual ? row.productName || "—" : labels.product ?? row.productName ?? "—",
    variant: isManual ? "—" : labels.variant ?? "—",
    packaging: isManual ? "—" : labels.packaging ?? "—",
    quantity: String(row.quantity),
    unit: row.unit?.trim() || "—",
  };

  const saveDisabled =
    disabled ||
    resolvedUnitPrice <= 0 ||
    !Number.isFinite(resolvedUnitPrice) ||
    (draft.discountType === "percentage" && resolvedDiscountValue > 100);

  return (
    <div className="admin-quotation-line-pricing-panel">
      <QuotationLinePanelMainHead title="Set quotation price" />

      <section
        className="admin-quotation-line-pricing-panel__section"
        aria-labelledby="quotation-line-product-details"
      >
        <QuotationLinePanelSectionHead
          id="quotation-line-product-details"
          title="Product details"
        />
        <AdminRecordFormGrid>
          <ReadOnlyField label="Category" value={productDetailValues.category} />
          <ReadOnlyField label="Subcategory" value={productDetailValues.subcategory} />
          <ReadOnlyField label="Product" value={productDetailValues.product} />
          <ReadOnlyField label="Variant" value={productDetailValues.variant} />
          <ReadOnlyField label="Packaging" value={productDetailValues.packaging} />
          <ReadOnlyField label="Quantity" value={productDetailValues.quantity} />
          <div className="admin-quotation-line-unit-price-row">
            <ReadOnlyField label="Unit" value={productDetailValues.unit} />
            <QuotationUnitPriceField
              unitPriceInput={unitPriceInput}
              onUnitPriceInputChange={setUnitPriceInput}
              onUnitPriceChange={(unitPrice) => patchDraft({ unitPrice })}
              disabled={disabled}
              required
            />
          </div>
        </AdminRecordFormGrid>
      </section>

      <QuotationLineDiscountAndGstFields
        draft={draft}
        discountValueInput={discountValueInput}
        onDraftChange={patchDraft}
        onDiscountValueInputChange={setDiscountValueInput}
        disabled={disabled}
        fieldIdPrefix={FIELD_ID_PREFIX}
      />

      <div className="admin-enquiry-requirement-form-actions">
        <Button
          type="button"
          size="sm"
          variant="primary"
          className="admin-enquiry-requirement-form-btn"
          disabled={saveDisabled}
          onClick={handleSave}
        >
          Save
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="admin-enquiry-requirement-form-btn"
          disabled={disabled}
          onClick={handleCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}