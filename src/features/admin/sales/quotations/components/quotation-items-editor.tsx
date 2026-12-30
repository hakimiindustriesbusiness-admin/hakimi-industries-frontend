"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HiOutlineBanknotes, HiOutlineMinus, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import type {
  FieldArrayWithId,
  UseFieldArrayAppend,
  UseFieldArrayRemove,
  UseFieldArrayReplace,
  UseFieldArrayUpdate,
} from "react-hook-form";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import {
  QuotationAddProductPanel,
  createEmptyAddProductPricingDraft,
} from "@/features/admin/sales/quotations/components/quotation-add-product-panel";
import type { LinePricingDraft } from "@/features/admin/sales/quotations/components/quotation-line-pricing-fields";
import { QuotationLinePricingPanel } from "@/features/admin/sales/quotations/components/quotation-line-pricing-panel";
import { enquiriesService } from "@/features/admin/sales/enquiries/services/enquiries.service";
import type { EnquiryProductRequirement } from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  EMPTY_QUOTATION_PRODUCT_DRAFT,
  quotationProductDraftToLineItem,
  validateQuotationCatalogDraft,
  type QuotationFormValues,
  type QuotationProductDraft,
} from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  labelsFromEnquiryRequirement,
  labelsFromSavedQuotationLine,
  mapEnquiryRequirementToQuotationLine,
  quotationLineLabelKey,
  resolveQuotationLineLabels,
  type QuotationLineRowLabels,
} from "@/features/admin/sales/quotations/utils/quotation-enquiry-import";
import { formatInr } from "@/lib/utils/format-inr";
import {
  formatLineDiscountLabel,
  previewQuotationLine,
} from "@/features/admin/sales/quotations/utils/quotation-line-preview";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";
import { cn } from "@/lib/utils/cn";

const TABLE_ACTIONS = 2 as AdminTableActionCount;

function formatQuotationPrice(amount: number) {
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return formatInr(amount);
}

type RowLabels = QuotationLineRowLabels;

interface QuotationItemsEditorProps {
  fields: FieldArrayWithId<QuotationFormValues, "items", "id">[];
  append: UseFieldArrayAppend<QuotationFormValues, "items">;
  remove: UseFieldArrayRemove;
  replace: UseFieldArrayReplace<QuotationFormValues, "items">;
  update: UseFieldArrayUpdate<QuotationFormValues, "items">;
  linkedEnquiryId?: string;
  savedQuotation?: Quotation | null;
  supplyType?: Quotation["supplyType"];
  disabled?: boolean;
  rootArrayError?: string;
  showAddProductForm?: boolean;
  onShowAddProductFormChange?: (open: boolean) => void;
}

function applyEnquiryProductsToLines(
  linkedRequirements: EnquiryProductRequirement[],
  replace: UseFieldArrayReplace<QuotationFormValues, "items">,
  pendingImportLabelsRef: React.MutableRefObject<RowLabels[] | null>
) {
  if (!linkedRequirements.length) {
    pendingImportLabelsRef.current = null;
    replace([]);
    return;
  }
  const imported = linkedRequirements.map(mapEnquiryRequirementToQuotationLine);
  pendingImportLabelsRef.current = linkedRequirements.map(labelsFromEnquiryRequirement);
  replace(imported);
}

export function QuotationItemsEditor({
  fields,
  append,
  remove,
  replace,
  update,
  linkedEnquiryId,
  savedQuotation,
  supplyType = savedQuotation?.supplyType ?? "intra_state",
  disabled = false,
  rootArrayError,
  showAddProductForm: showAddProductFormProp,
  onShowAddProductFormChange,
}: QuotationItemsEditorProps) {
  const [rowLabels, setRowLabels] = useState<Record<string, RowLabels>>({});
  const pendingImportLabelsRef = useRef<RowLabels[] | null>(null);
  const syncedEnquiryIdRef = useRef<string | null>(null);
  const mountedRef = useRef(false);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);

  const [productDraft, setProductDraft] = useState<QuotationProductDraft>(() => ({
    ...EMPTY_QUOTATION_PRODUCT_DRAFT,
  }));
  const [productDraftLabels, setProductDraftLabels] = useState<RowLabels>({});
  const [productDraftErrors, setProductDraftErrors] = useState<
    Partial<Record<keyof QuotationProductDraft, string>>
  >({});
  const [addProductPricingDraft, setAddProductPricingDraft] = useState<LinePricingDraft>(() =>
    createEmptyAddProductPricingDraft()
  );
  const [pricingDraftError, setPricingDraftError] = useState<string | null>(null);
  const [pendingLabels, setPendingLabels] = useState<RowLabels | null>(null);
  const [showAddProductFormInternal, setShowAddProductFormInternal] = useState(false);
  const showAddProductForm = showAddProductFormProp ?? showAddProductFormInternal;
  const setShowAddProductForm = onShowAddProductFormChange ?? setShowAddProductFormInternal;
  const [showPricingPanel, setShowPricingPanel] = useState(false);

  const closePricingPanel = useCallback(() => {
    setShowPricingPanel(false);
    setSelectedLineId(null);
  }, []);

  const openPricingForLine = useCallback(
    (index: number) => {
      const lineId = fields[index]?.id;
      if (!lineId) return;
      setShowAddProductForm(false);
      setSelectedLineId(lineId);
      setShowPricingPanel(true);
    },
    [fields, setShowAddProductForm]
  );

  useEffect(() => {
    if (showAddProductForm) {
      closePricingPanel();
    }
  }, [showAddProductForm, closePricingPanel]);

  const linkedEnquiryQuery = useQuery({
    queryKey: ["enquiries", linkedEnquiryId, "quotation-line-items"],
    queryFn: () => enquiriesService.getById(linkedEnquiryId!),
    enabled: Boolean(linkedEnquiryId),
  });

  const linkedEnquiry = linkedEnquiryQuery.data?.data;
  const linkedRequirements = linkedEnquiry?.productRequirements ?? [];

  useEffect(() => {
    if (!savedQuotation?.items.length) return;
    setRowLabels((prev) => {
      const next = { ...prev };
      let changed = false;
      savedQuotation.items.forEach((apiLine, index) => {
        const field = fields[index];
        if (!field) return;
        const key = quotationLineLabelKey(field);
        if (next[key]) return;
        const fromApi = labelsFromSavedQuotationLine(apiLine);
        if (
          fromApi.category ||
          fromApi.subcategory ||
          fromApi.product ||
          fromApi.variant ||
          fromApi.packaging
        ) {
          next[key] = fromApi;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [savedQuotation, fields]);

  useEffect(() => {
    const pending = pendingImportLabelsRef.current;
    if (!pending?.length || fields.length < pending.length) return;
    const startIndex = fields.length - pending.length;
    setRowLabels((prev) => {
      const next = { ...prev };
      pending.forEach((labels, offset) => {
        const field = fields[startIndex + offset];
        if (field) next[quotationLineLabelKey(field)] = labels;
      });
      return next;
    });
    pendingImportLabelsRef.current = null;
  }, [fields]);

  useEffect(() => {
    setRowLabels((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const field of fields) {
        const key = quotationLineLabelKey(field);
        if (next[key]) continue;
        if (next[field.id]) {
          next[key] = next[field.id];
          delete next[field.id];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [fields]);

  useEffect(() => {
    if (!linkedEnquiryId) {
      syncedEnquiryIdRef.current = null;
      mountedRef.current = false;
      return;
    }
    if (linkedEnquiryQuery.isLoading || !linkedEnquiry) return;

    if (!mountedRef.current) {
      mountedRef.current = true;
      if (fields.length > 0) {
        syncedEnquiryIdRef.current = linkedEnquiryId;
        return;
      }
    } else if (syncedEnquiryIdRef.current === linkedEnquiryId) {
      return;
    }

    syncedEnquiryIdRef.current = linkedEnquiryId;
    applyEnquiryProductsToLines(linkedRequirements, replace, pendingImportLabelsRef);
    closePricingPanel();
  }, [linkedEnquiryId, linkedEnquiry, linkedEnquiryQuery.isLoading, linkedRequirements, replace, fields.length, closePricingPanel]);

  useEffect(() => {
    if (!pendingLabels || fields.length === 0) return;
    const last = fields[fields.length - 1];
    setRowLabels((prev) => ({ ...prev, [quotationLineLabelKey(last)]: pendingLabels }));
    setPendingLabels(null);
  }, [fields, pendingLabels]);

  useEffect(() => {
    if (selectedLineId && !fields.some((field) => field.id === selectedLineId)) {
      closePricingPanel();
    }
  }, [fields, selectedLineId, closePricingPanel]);

  const resetProductDraft = useCallback(() => {
    setProductDraft({ ...EMPTY_QUOTATION_PRODUCT_DRAFT });
    setProductDraftLabels({});
    setProductDraftErrors({});
    setAddProductPricingDraft(createEmptyAddProductPricingDraft());
    setPricingDraftError(null);
  }, []);

  useEffect(() => {
    if (!showAddProductForm) return;
    resetProductDraft();
    // Fresh add-product form whenever the panel opens
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional on open only
  }, [showAddProductForm]);

  const handleAddProduct = (pricing: LinePricingDraft) => {
    const errors = validateQuotationCatalogDraft(productDraft);
    if (Object.keys(errors).length > 0) {
      setProductDraftErrors(errors);
      return;
    }
    if (pricing.discountType === "percentage" && pricing.discountValue > 100) {
      setPricingDraftError("Discount cannot exceed 100%.");
      return;
    }
    setProductDraftErrors({});
    setPricingDraftError(null);
    append(quotationProductDraftToLineItem(productDraft, pricing));
    setPendingLabels({ ...productDraftLabels });
    resetProductDraft();
    setShowAddProductForm(false);
  };

  const closeAddProductForm = () => {
    resetProductDraft();
    setShowAddProductForm(false);
  };

  const handleDelete = (index: number) => {
    const line = fields[index];
    remove(index);
    if (line) {
      const labelKey = quotationLineLabelKey(line);
      setRowLabels((prev) => {
        const next = { ...prev };
        delete next[labelKey];
        if (line.id) delete next[line.id];
        return next;
      });
    }
    if (line?.id && line.id === selectedLineId) {
      closePricingPanel();
    }
  };

  const showTable =
    fields.length > 0 || (linkedEnquiryId && linkedEnquiryQuery.isLoading);

  return (
    <div className="admin-enquiry-requirements-editor admin-quotation-line-items-editor">
      {showAddProductForm ? (
        <div className="admin-quotation-add-product-shell">
          <QuotationAddProductPanel
            catalogDraft={productDraft}
            catalogErrors={productDraftErrors}
            onCatalogChange={setProductDraft}
            onCatalogLabelsChange={setProductDraftLabels}
            pricingDraft={addProductPricingDraft}
            onPricingChange={setAddProductPricingDraft}
            onSave={handleAddProduct}
            onCancel={closeAddProductForm}
            disabled={disabled}
          />
          {pricingDraftError ? <p className="admin-form-error">{pricingDraftError}</p> : null}
        </div>
      ) : null}

      {showPricingPanel ? (
        <QuotationLinePricingPanel
          fields={fields}
          rowLabels={rowLabels}
          selectedLineId={selectedLineId}
          onClose={closePricingPanel}
          update={update}
          disabled={disabled}
        />
      ) : null}

      {showTable ? (
        <div className="admin-enquiry-requirements-table-wrap admin-quotation-line-items-table-wrap">
          <div className="admin-list-table-panel">
            <div className="admin-table-scroll">
              <table className="admin-table admin-table--enquiry-requirements admin-table--quotation-line-items">
                <thead>
                  <tr className="admin-table-row">
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-index">#</th>
                    <th className="admin-table-th admin-table-th-center">Category</th>
                    <th className="admin-table-th admin-table-th-center">Subcategory</th>
                    <th className="admin-table-th admin-table-th-center">Product</th>
                    <th className="admin-table-th admin-table-th-center">Variant</th>
                    <th className="admin-table-th admin-table-th-center">Packaging</th>
                    <th className="admin-table-th admin-table-th-center admin-table-th-count">Qty</th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-money">
                      Quotation price
                    </th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-money">
                      Discount
                    </th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-money">
                      After discount
                    </th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-price-gst">
                      Price &amp; GST
                    </th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-money">GST</th>
                    <th className="admin-table-th admin-table-th-center admin-quotation-line-th-money">
                      Total after GST
                    </th>
                    <th
                      className={`admin-table-th admin-table-th-actions admin-table-col-actions--${TABLE_ACTIONS}`}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {linkedEnquiryQuery.isLoading && fields.length === 0 ? (
                    <tr className="admin-table-row">
                      <td className="admin-table-td admin-record-form-span-full" colSpan={14}>
                        <span className="text-sm text-[var(--admin-muted)]">Loading products…</span>
                      </td>
                    </tr>
                  ) : null}
                  {fields.map((field, index) => {
                    const row = field;
                    const labels = resolveQuotationLineLabels(row, rowLabels, field.id);
                    const isManual = row.itemType === "manual";
                    const priceLabel = formatQuotationPrice(row.unitPrice);
                    const preview = previewQuotationLine(row, supplyType);
                    const discountLabel = formatLineDiscountLabel(row);
                    const isSelected = showPricingPanel && field.id === selectedLineId;
                    return (
                      <tr
                        key={field.id}
                        className={cn(
                          "admin-table-row admin-quotation-line-row",
                          isSelected && "admin-quotation-line-row--selected"
                        )}
                        onClick={() => openPricingForLine(index)}
                      >
                        <td className="admin-table-td admin-table-td-center tabular-nums">
                          {index + 1}
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isManual ? "Manual" : labels.category ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isManual ? "—" : labels.subcategory ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isManual
                              ? row.productName || "—"
                              : labels.product ?? row.productName ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isManual ? "—" : labels.variant ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isManual ? "—" : labels.packaging ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-table-td-count">
                          {row.quantity} {row.unit}
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-quotation-line-td-money tabular-nums">
                          {priceLabel ? (
                            <AdminTableText className="admin-table-text--center">{priceLabel}</AdminTableText>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">Not set</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-quotation-line-td-money">
                          {discountLabel ? (
                            <div className="admin-quotation-line-discount-cell">
                              <AdminTableText className="admin-table-text--center">{discountLabel}</AdminTableText>
                              {preview && preview.discountAmount > 0 ? (
                                <span className="admin-quotation-line-discount-amount">
                                  <HiOutlineMinus className="admin-quotation-line-discount-amount__icon" aria-hidden />
                                  {formatInr(preview.discountAmount)}
                                </span>
                              ) : null}
                            </div>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-quotation-line-td-money tabular-nums">
                          {preview ? (
                            <AdminTableText className="admin-table-text--center">
                              {formatInr(preview.taxableAmount)}
                            </AdminTableText>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          {row.unitPrice > 0 ? (
                            <AdminTableText className="admin-table-text--center">
                              {row.priceIncludesGst ? "Inclusive" : "Exclusive"}
                            </AdminTableText>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-quotation-line-td-money tabular-nums">
                          {preview && row.gstApplicable && preview.gstAmount > 0 ? (
                            <AdminTableText className="admin-table-text--center">
                              {formatInr(preview.gstAmount)}
                            </AdminTableText>
                          ) : preview && !row.gstApplicable ? (
                            <span className="text-sm text-[var(--admin-muted)]">N/A</span>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-quotation-line-td-money tabular-nums">
                          {preview ? (
                            <AdminTableText className="admin-table-text--center admin-quotation-line-total-after-gst">
                              {formatInr(preview.lineTotal)}
                            </AdminTableText>
                          ) : (
                            <span className="text-sm text-[var(--admin-muted)]">—</span>
                          )}
                        </td>
                        <td className="admin-table-td admin-table-td-actions">
                          <div
                            className="admin-table-row-actions"
                            onClick={(event) => event.stopPropagation()}
                          >
                            <AdminTableIconButton
                              label="Set quotation price"
                              onClick={() => openPricingForLine(index)}
                              disabled={disabled}
                            >
                              <HiOutlineBanknotes className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                            </AdminTableIconButton>
                            <AdminTableIconButton
                              label="Delete line"
                              tone="danger"
                              onClick={() => handleDelete(index)}
                              disabled={disabled}
                            >
                              <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                            </AdminTableIconButton>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : linkedEnquiryId && !linkedEnquiryQuery.isLoading && linkedRequirements.length === 0 ? (
        <p className="text-sm text-[var(--admin-muted)]">No products to display for this enquiry.</p>
      ) : null}

      {rootArrayError ? <p className="admin-form-error">{rootArrayError}</p> : null}
    </div>
  );
}