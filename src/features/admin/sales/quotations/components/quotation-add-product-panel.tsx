"use client";

import { useEffect, useRef, useState, type MutableRefObject } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import { QuotationLineCatalogFields } from "@/features/admin/sales/quotations/components/quotation-line-catalog-fields";
import {
  QuotationLineDiscountAndGstFields,
  EMPTY_LINE_PRICING_DRAFT,
  numberToDecimalInput,
  parseDecimalInput,
  type LinePricingDraft,
} from "@/features/admin/sales/quotations/components/quotation-line-pricing-fields";
import type { QuotationProductDraft } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import {
  QuotationLinePanelMainHead,
  QuotationLinePanelSectionHead,
} from "@/features/admin/sales/quotations/components/quotation-line-panel-headings";
import type { QuotationLineRowLabels } from "@/features/admin/sales/quotations/utils/quotation-enquiry-import";

const FIELD_ID_PREFIX = "quotation-add-product";

export function QuotationAddProductPanel({
  catalogDraft,
  catalogErrors,
  onCatalogChange,
  onCatalogLabelsChange,
  pricingDraft,
  onPricingChange,
  onSave,
  onCancel,
  disabled,
}: {
  catalogDraft: QuotationProductDraft;
  catalogErrors: Partial<Record<keyof QuotationProductDraft, string>>;
  onCatalogChange: (next: QuotationProductDraft) => void;
  onCatalogLabelsChange: (labels: QuotationLineRowLabels) => void;
  pricingDraft: LinePricingDraft;
  onPricingChange: (next: LinePricingDraft) => void;
  onSave: (pricing: LinePricingDraft) => void;
  onCancel: () => void;
  disabled?: boolean;
}) {
  const [unitPriceInput, setUnitPriceInput] = useState(() =>
    numberToDecimalInput(pricingDraft.unitPrice)
  );
  const [discountValueInput, setDiscountValueInput] = useState(() =>
    pricingDraft.discountType !== "none" && pricingDraft.discountValue > 0
      ? String(pricingDraft.discountValue)
      : ""
  );

  const productId = catalogDraft.productId ?? "";
  const productQuery = useQuery({
    queryKey: ["products", productId, "quotation-add-product-gst"],
    queryFn: () => productsService.getById(productId),
    enabled: Boolean(productId),
  });

  const gstSyncedProductIdRef = useRef<string | null>(null);
  const pricingDraftRef = useRef(pricingDraft) as MutableRefObject<LinePricingDraft>;
  pricingDraftRef.current = pricingDraft;

  useEffect(() => {
    gstSyncedProductIdRef.current = null;
  }, [productId]);

  useEffect(() => {
    if (!productQuery.data?.data || !productId) return;
    if (gstSyncedProductIdRef.current === productId) return;
    gstSyncedProductIdRef.current = productId;
    const product = productQuery.data.data;
    const current = pricingDraftRef.current;
    const keepExistingGst = Boolean(current.hsnCode?.trim()) && current.unitPrice > 0;
    if (keepExistingGst) return;
    onPricingChange({
      ...current,
      hsnCode: product.hsnCode ?? current.hsnCode,
      gstApplicable: product.gstApplicable,
      gstValue: product.gstValue,
    });
  }, [productQuery.data?.data, productId, onPricingChange]);

  const patchPricing = (patch: Partial<LinePricingDraft>) => {
    onPricingChange({ ...pricingDraft, ...patch });
  };

  const handleSaveClick = () => {
    const unitPrice = parseDecimalInput(unitPriceInput) ?? pricingDraft.unitPrice;
    const discountValue =
      pricingDraft.discountType === "none"
        ? 0
        : (parseDecimalInput(discountValueInput) ?? pricingDraft.discountValue);
    if (pricingDraft.discountType === "percentage" && discountValue > 100) return;
    onSave({
      ...pricingDraft,
      unitPrice,
      discountValue,
    });
  };

  return (
    <div className="admin-quotation-line-pricing-panel admin-quotation-add-product-panel">
      <QuotationLinePanelMainHead title="Add product" />

      <section
        className="admin-quotation-line-pricing-panel__section"
        aria-labelledby={`${FIELD_ID_PREFIX}-catalog`}
      >
        <QuotationLinePanelSectionHead id={`${FIELD_ID_PREFIX}-catalog`} title="Product details" />
        <QuotationLineCatalogFields
          value={catalogDraft}
          onChange={onCatalogChange}
          onLabelsChange={onCatalogLabelsChange}
          errors={catalogErrors}
          disabled={disabled}
          unitPriceInput={unitPriceInput}
          onUnitPriceInputChange={setUnitPriceInput}
          onUnitPriceChange={(unitPrice) => patchPricing({ unitPrice })}
        />
      </section>

      <QuotationLineDiscountAndGstFields
        draft={pricingDraft}
        discountValueInput={discountValueInput}
        onDraftChange={patchPricing}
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
          disabled={disabled}
          onClick={handleSaveClick}
        >
          Save product
        </Button>
        <Button
          type="button"
          size="sm"
          variant="secondary"
          className="admin-enquiry-requirement-form-btn"
          disabled={disabled}
          onClick={onCancel}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}

export function createEmptyAddProductPricingDraft(): LinePricingDraft {
  return { ...EMPTY_LINE_PRICING_DRAFT };
}