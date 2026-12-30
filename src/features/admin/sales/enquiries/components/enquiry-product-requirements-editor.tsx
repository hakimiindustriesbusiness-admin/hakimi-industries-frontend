"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { HiOutlinePencilSquare, HiOutlinePlus, HiOutlineTrash } from "react-icons/hi2";
import type {
  FieldArrayWithId,
  UseFieldArrayAppend,
  UseFieldArrayRemove,
  UseFieldArrayUpdate,
} from "react-hook-form";
import { AdminSelect } from "@/components/shared/admin-select";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import { productVariantsService } from "@/features/admin/products/variants/services/product-variants.service";
import { productPackagingService } from "@/features/admin/sales/product-packaging/services/product-packaging.service";
import {
  EMPTY_ENQUIRY_PRODUCT_REQUIREMENT,
  validateCatalogueProductRequirementDraft,
  type EnquiryFormValues,
  type EnquiryProductRequirementDraft,
} from "@/features/admin/sales/enquiries/schemas/enquiry.schema";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";

export type ProductRequirementRowLabels = {
  category?: string;
  subcategory?: string;
  product?: string;
  variant?: string;
  packaging?: string;
};

type RequirementFieldId = string;

function emptyLabels(): ProductRequirementRowLabels {
  return {};
}

function RequirementCatalogueFields({
  value,
  onChange,
  onLabelsChange,
  errors,
  disabled,
}: {
  value: EnquiryProductRequirementDraft;
  onChange: (next: EnquiryProductRequirementDraft) => void;
  onLabelsChange?: (labels: ProductRequirementRowLabels) => void;
  errors?: Partial<Record<keyof EnquiryProductRequirementDraft, string>>;
  disabled?: boolean;
}) {
  const categoryId = value.categoryId ?? "";
  const subcategoryId = value.subcategoryId ?? "";
  const productId = value.productId ?? "";

  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options", "enquiry-form"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
  });

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options", categoryId, "enquiry-form"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        parentId: categoryId,
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: Boolean(categoryId),
  });

  const productsQuery = useQuery({
    queryKey: ["products", "enquiry-form", subcategoryId],
    queryFn: () =>
      productsService.list({
        subcategoryId,
        perPage: 100,
        sort: "name",
        order: "asc",
        status: "active",
      }),
    enabled: Boolean(subcategoryId),
  });

  const variantsQuery = useQuery({
    queryKey: ["product-variants", "enquiry-form", productId],
    queryFn: () =>
      productVariantsService.list({
        productId,
        perPage: 100,
        sort: "name",
        order: "asc",
        status: "active",
      }),
    enabled: Boolean(productId),
  });

  const packagingQuery = useQuery({
    queryKey: ["product-packaging", "enquiry-form", "active"],
    queryFn: () =>
      productPackagingService.list({
        perPage: 100,
        sort: "packagingOption",
        order: "asc",
        status: "active",
      }),
  });

  const mainCategoryOptions = useMemo(
    () =>
      (mainCategoriesQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.name,
      })),
    [mainCategoriesQuery.data?.data]
  );

  const subcategoryOptions = useMemo(
    () =>
      (subcategoriesQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.name,
      })),
    [subcategoriesQuery.data?.data]
  );

  const productOptions = useMemo(
    () =>
      (productsQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.productCode ? `${row.name} (${row.productCode})` : row.name,
      })),
    [productsQuery.data?.data]
  );

  const variantOptions = useMemo(
    () =>
      (variantsQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.variantCode ? `${row.name} (${row.variantCode})` : row.name,
      })),
    [variantsQuery.data?.data]
  );

  const packagingOptions = useMemo(
    () =>
      (packagingQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.packagingOption || row.packagingCode,
      })),
    [packagingQuery.data?.data]
  );

  const emitLabels = useCallback(
    (labels: ProductRequirementRowLabels) => {
      onLabelsChange?.(labels);
    },
    [onLabelsChange]
  );

  const labelFromOptions = (
    options: { value: string; label: string }[],
    id: string
  ): string | undefined => options.find((o) => o.value === id)?.label;

  return (
    <AdminRecordFormGrid className="admin-enquiry-requirement-fields">
      <FormField label="Category" error={errors?.categoryId} required>
        <AdminSelect
          options={mainCategoryOptions}
          value={categoryId}
          placeholder={mainCategoriesQuery.isLoading ? "Loading…" : "Select category"}
          isLoading={mainCategoriesQuery.isLoading}
          disabled={disabled}
          hasError={!!errors?.categoryId}
          onChange={(event) => {
            const next = event.target.value;
            const categoryLabel = labelFromOptions(mainCategoryOptions, next);
            onChange({
              ...value,
              categoryId: next,
              subcategoryId: "",
              productId: "",
              variantId: "",
              packagingId: "",
            });
            emitLabels({
              category: categoryLabel,
              subcategory: undefined,
              product: undefined,
              variant: undefined,
              packaging: value.packagingId
                ? labelFromOptions(packagingOptions, value.packagingId ?? "")
                : undefined,
            });
          }}
        />
      </FormField>
      <FormField label="Subcategory" error={errors?.subcategoryId} required>
        <AdminSelect
          options={subcategoryOptions}
          value={subcategoryId}
          placeholder={
            !categoryId
              ? "Select category first"
              : subcategoriesQuery.isLoading
                ? "Loading…"
                : "Select subcategory"
          }
          isLoading={subcategoriesQuery.isLoading}
          disabled={disabled || !categoryId}
          hasError={!!errors?.subcategoryId}
          onChange={(event) => {
            const next = event.target.value;
            onChange({
              ...value,
              subcategoryId: next,
              productId: "",
              variantId: "",
              packagingId: "",
            });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, next),
              product: undefined,
              variant: undefined,
              packaging: value.packagingId
                ? labelFromOptions(packagingOptions, value.packagingId ?? "")
                : undefined,
            });
          }}
        />
      </FormField>
      <FormField label="Product" error={errors?.productId}>
        <AdminSelect
          options={productOptions}
          value={productId}
          placeholder={
            !subcategoryId
              ? "Select subcategory first"
              : productsQuery.isLoading
                ? "Loading…"
                : "Select product (optional)"
          }
          isLoading={productsQuery.isLoading}
          disabled={disabled || !subcategoryId}
          onChange={(event) => {
            const next = event.target.value;
            onChange({
              ...value,
              productId: next,
              variantId: "",
              packagingId: "",
            });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, subcategoryId),
              product: next ? labelFromOptions(productOptions, next) : undefined,
              variant: undefined,
              packaging: value.packagingId
                ? labelFromOptions(packagingOptions, value.packagingId ?? "")
                : undefined,
            });
          }}
        />
      </FormField>
      <FormField label="Variant" error={errors?.variantId}>
        <AdminSelect
          options={variantOptions}
          value={value.variantId ?? ""}
          placeholder={
            !productId
              ? "Select product first"
              : variantsQuery.isLoading
                ? "Loading…"
                : "Select variant (optional)"
          }
          isLoading={variantsQuery.isLoading}
          disabled={disabled || !productId}
          onChange={(event) => {
            const next = event.target.value;
            onChange({
              ...value,
              variantId: next,
              packagingId: "",
            });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, subcategoryId),
              product: productId ? labelFromOptions(productOptions, productId) : undefined,
              variant: next ? labelFromOptions(variantOptions, next) : undefined,
              packaging: value.packagingId
                ? labelFromOptions(packagingOptions, value.packagingId ?? "")
                : undefined,
            });
          }}
        />
      </FormField>
      <FormField label="Packaging" error={errors?.packagingId}>
        <AdminSelect
          options={packagingOptions}
          value={value.packagingId ?? ""}
          placeholder={packagingQuery.isLoading ? "Loading…" : "Select packaging (optional)"}
          isLoading={packagingQuery.isLoading}
          disabled={disabled}
          onChange={(event) => {
            const next = event.target.value;
            onChange({ ...value, packagingId: next });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, subcategoryId),
              product: productId ? labelFromOptions(productOptions, productId) : undefined,
              variant: value.variantId
                ? labelFromOptions(variantOptions, value.variantId ?? "")
                : undefined,
              packaging: next ? labelFromOptions(packagingOptions, next) : undefined,
            });
          }}
        />
      </FormField>
      <FormField label="Requested quantity">
        <Input
          type="number"
          min={0}
          step="any"
          disabled={disabled}
          value={
            value.requestedQuantity != null && !Number.isNaN(value.requestedQuantity)
              ? String(value.requestedQuantity)
              : ""
          }
          onChange={(event) => {
            const raw = event.target.value;
            onChange({
              ...value,
              requestedQuantity: raw === "" ? undefined : Number(raw),
            });
          }}
        />
      </FormField>
      <FormField
        className="admin-record-form-span-full"
        label="Additional requirements"
        error={errors?.requirementDescription}
      >
        <Textarea
          rows={3}
          disabled={disabled}
          placeholder="Optional notes about size, grade, delivery, etc."
          value={value.requirementDescription ?? ""}
          onChange={(event) =>
            onChange({ ...value, requirementDescription: event.target.value })
          }
        />
      </FormField>
    </AdminRecordFormGrid>
  );
}

export type ProductRequirementSeedLabel = ProductRequirementRowLabels;

interface EnquiryProductRequirementsEditorProps {
  fields: FieldArrayWithId<EnquiryFormValues, "productRequirements", "id">[];
  append: UseFieldArrayAppend<EnquiryFormValues, "productRequirements">;
  update: UseFieldArrayUpdate<EnquiryFormValues, "productRequirements">;
  remove: UseFieldArrayRemove;
  disabled?: boolean;
  isCreate: boolean;
  rootArrayError?: string;
  seedLabels?: ProductRequirementSeedLabel[];
}

const TABLE_ACTIONS = 2 as AdminTableActionCount;

export function EnquiryProductRequirementsEditor({
  fields,
  append,
  update,
  remove,
  disabled,
  isCreate,
  rootArrayError,
  seedLabels,
}: EnquiryProductRequirementsEditorProps) {
  const [draft, setDraft] = useState<EnquiryProductRequirementDraft>(() => ({
    ...EMPTY_ENQUIRY_PRODUCT_REQUIREMENT,
  }));
  const [draftLabels, setDraftLabels] = useState<ProductRequirementRowLabels>(emptyLabels);
  const [draftErrors, setDraftErrors] = useState<
    Partial<Record<keyof EnquiryProductRequirementDraft, string>>
  >({});
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [rowLabels, setRowLabels] = useState<Record<RequirementFieldId, ProductRequirementRowLabels>>(
    {}
  );

  useEffect(() => {
    if (!seedLabels?.length) return;
    setRowLabels((prev) => {
      const next = { ...prev };
      fields.forEach((field, index) => {
        if (seedLabels[index] && !next[field.id]) {
          next[field.id] = seedLabels[index];
        }
      });
      return next;
    });
  }, [fields, seedLabels]);

  const resetDraft = useCallback(() => {
    setDraft({ ...EMPTY_ENQUIRY_PRODUCT_REQUIREMENT });
    setDraftLabels(emptyLabels());
    setDraftErrors({});
    setEditingIndex(null);
  }, []);

  const [pendingLabels, setPendingLabels] = useState<ProductRequirementRowLabels | null>(null);

  const handleSaveDraft = () => {
    const errors = validateCatalogueProductRequirementDraft(draft);
    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors);
      return;
    }
    setDraftErrors({});
    const labels = { ...draftLabels };
    if (editingIndex != null) {
      update(editingIndex, { ...draft });
      const fieldId = fields[editingIndex]?.id;
      if (fieldId) {
        setRowLabels((prev) => ({ ...prev, [fieldId]: labels }));
      }
    } else {
      append({ ...draft });
      setPendingLabels(labels);
    }
    resetDraft();
  };

  useEffect(() => {
    if (!pendingLabels || fields.length === 0) return;
    const last = fields[fields.length - 1];
    setRowLabels((prev) => ({ ...prev, [last.id]: pendingLabels }));
    setPendingLabels(null);
  }, [fields, pendingLabels]);

  const startEdit = (index: number) => {
    const row = fields[index];
    setDraft({
      requirementType: row.requirementType,
      categoryId: row.categoryId ?? "",
      subcategoryId: row.subcategoryId ?? "",
      productId: row.productId ?? "",
      variantId: row.variantId ?? "",
      packagingId: row.packagingId ?? "",
      requestedQuantity: row.requestedQuantity,
      unit: row.unit ?? "",
      requirementDescription: row.requirementDescription ?? "",
    });
    setDraftLabels(rowLabels[row.id] ?? emptyLabels());
    setEditingIndex(index);
    setDraftErrors({});
  };

  const handleDelete = (index: number) => {
    const fieldId = fields[index]?.id;
    remove(index);
    if (fieldId) {
      setRowLabels((prev) => {
        const next = { ...prev };
        delete next[fieldId];
        return next;
      });
    }
    if (editingIndex === index) {
      resetDraft();
    } else if (editingIndex != null && editingIndex > index) {
      setEditingIndex(editingIndex - 1);
    }
  };

  return (
    <div className="admin-enquiry-requirements-editor">
      <p className="admin-enquiry-requirement-form-title">Product</p>

      {draft.requirementType === "free_text" && !isCreate ? (
        <FormField
          label="Requirement description"
          error={draftErrors.requirementDescription}
          required
          className="admin-record-form-span-full"
        >
          <Textarea
            rows={4}
            disabled={disabled}
            value={draft.requirementDescription ?? ""}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                requirementDescription: event.target.value,
              }))
            }
          />
        </FormField>
      ) : (
        <RequirementCatalogueFields
          value={draft}
          onChange={setDraft}
          onLabelsChange={setDraftLabels}
          errors={draftErrors}
          disabled={disabled}
        />
      )}

      <div className="admin-enquiry-requirement-form-actions">
        <Button
          type="button"
          size="sm"
          variant="primary"
          className="admin-enquiry-requirement-form-btn"
          disabled={disabled}
          onClick={handleSaveDraft}
        >
          <HiOutlinePlus className="h-4 w-4" aria-hidden />
          {editingIndex != null ? "Save product" : "Add product"}
        </Button>
        {editingIndex != null ? (
          <Button
            type="button"
            size="sm"
            variant="secondary"
            className="admin-enquiry-requirement-form-btn"
            disabled={disabled}
            onClick={resetDraft}
          >
            Cancel
          </Button>
        ) : null}
      </div>

      {fields.length > 0 ? (
        <div className="admin-enquiry-requirements-table-wrap">
          <div className="admin-list-table-panel">
            <div className="admin-table-scroll">
              <table className="admin-table admin-table--enquiry-requirements">
                <thead>
                  <tr className="admin-table-row">
                    <th className="admin-table-th admin-table-th-center">Category</th>
                    <th className="admin-table-th admin-table-th-center">Subcategory</th>
                    <th className="admin-table-th admin-table-th-center">Product</th>
                    <th className="admin-table-th admin-table-th-center">Variant</th>
                    <th className="admin-table-th admin-table-th-center">Packaging</th>
                    <th className="admin-table-th admin-table-th-center admin-table-th-count">Qty</th>
                    <th
                      className={`admin-table-th admin-table-th-actions admin-table-col-actions--${TABLE_ACTIONS}`}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {fields.map((field, index) => {
                    const row = field;
                    const labels = rowLabels[field.id] ?? {};
                    const isFreeText = row.requirementType === "free_text";
                    return (
                      <tr key={field.id} className="admin-table-row">
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isFreeText ? "Free text" : labels.category ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {isFreeText ? "—" : labels.subcategory ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {labels.product ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {labels.variant ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center">
                          <AdminTableText className="admin-table-text--center">
                            {labels.packaging ?? "—"}
                          </AdminTableText>
                        </td>
                        <td className="admin-table-td admin-table-td-center admin-table-td-count">
                          {row.requestedQuantity != null ? String(row.requestedQuantity) : "—"}
                        </td>
                        <td className="admin-table-td admin-table-td-actions">
                          <div className="admin-table-row-actions">
                            <AdminTableIconButton
                              label="Edit product"
                              onClick={() => startEdit(index)}
                              disabled={disabled}
                            >
                              <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                            </AdminTableIconButton>
                            <AdminTableIconButton
                              label="Delete product"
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
      ) : null}

      {rootArrayError ? <p className="admin-form-error">{rootArrayError}</p> : null}
    </div>
  );
}