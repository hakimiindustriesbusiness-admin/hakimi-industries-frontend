"use client";

import { useCallback, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminSelect } from "@/components/shared/admin-select";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import { productVariantsService } from "@/features/admin/products/variants/services/product-variants.service";
import { productPackagingService } from "@/features/admin/sales/product-packaging/services/product-packaging.service";
import type { QuotationLineRowLabels } from "@/features/admin/sales/quotations/utils/quotation-enquiry-import";
import type { QuotationProductDraft } from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { QuotationUnitPriceField } from "@/features/admin/sales/quotations/components/quotation-unit-price-field";

export function QuotationLineCatalogFields({
  value,
  onChange,
  onLabelsChange,
  errors,
  disabled,
  unitPriceInput,
  onUnitPriceInputChange,
  onUnitPriceChange,
  unitPriceRequired = false,
}: {
  value: QuotationProductDraft;
  onChange: (next: QuotationProductDraft) => void;
  onLabelsChange?: (labels: QuotationLineRowLabels) => void;
  errors?: Partial<Record<keyof QuotationProductDraft, string>>;
  disabled?: boolean;
  unitPriceInput?: string;
  onUnitPriceInputChange?: (value: string) => void;
  onUnitPriceChange?: (amount: number) => void;
  unitPriceRequired?: boolean;
}) {
  const showUnitPrice = unitPriceInput !== undefined && onUnitPriceInputChange && onUnitPriceChange;
  const categoryId = value.categoryId ?? "";
  const subcategoryId = value.subcategoryId ?? "";
  const productId = value.productId ?? "";

  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options", "quotation-line-form"],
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
    queryKey: ["categories", "sub-options", categoryId, "quotation-line-form"],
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
    queryKey: ["products", "quotation-line-form", subcategoryId],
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
    queryKey: ["product-variants", "quotation-line-form", productId],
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
    queryKey: ["product-packaging", "quotation-line-form", "active"],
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
    (labels: QuotationLineRowLabels) => {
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
            onChange({
              ...value,
              categoryId: next,
              subcategoryId: "",
              productId: "",
              variantId: "",
              packagingId: "",
            });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, next),
              subcategory: undefined,
              product: undefined,
              variant: undefined,
              packaging: undefined,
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
              packaging: undefined,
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
                : "Select product"
          }
          isLoading={productsQuery.isLoading}
          disabled={disabled || !subcategoryId}
          hasError={!!errors?.productId}
          onChange={(event) => {
            const next = event.target.value;
            const productLabel = next ? labelFromOptions(productOptions, next) : undefined;
            onChange({
              ...value,
              productId: next,
              variantId: "",
              packagingId: "",
              productName: productLabel ?? "",
            });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, subcategoryId),
              product: productLabel,
              variant: undefined,
              packaging: undefined,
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
            onChange({ ...value, variantId: next, packagingId: "" });
            emitLabels({
              category: labelFromOptions(mainCategoryOptions, categoryId),
              subcategory: labelFromOptions(subcategoryOptions, subcategoryId),
              product: productId ? labelFromOptions(productOptions, productId) : undefined,
              variant: next ? labelFromOptions(variantOptions, next) : undefined,
              packaging: undefined,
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
      <FormField label="Quantity" error={errors?.quantity} required>
        <Input
          type="number"
          min={0}
          step="any"
          disabled={disabled}
          hasError={!!errors?.quantity}
          value={value.quantity > 0 ? String(value.quantity) : ""}
          onChange={(event) => {
            const raw = event.target.value;
            onChange({
              ...value,
              quantity: raw === "" ? 0 : Number(raw),
            });
          }}
        />
      </FormField>
      <div className="admin-quotation-line-unit-price-row">
        <FormField label="Unit" error={errors?.unit} required>
          <Input
            disabled={disabled}
            hasError={!!errors?.unit}
            placeholder="e.g. pieces, kg"
            value={value.unit ?? ""}
            onChange={(event) => onChange({ ...value, unit: event.target.value })}
          />
        </FormField>
        {showUnitPrice ? (
          <QuotationUnitPriceField
            unitPriceInput={unitPriceInput}
            onUnitPriceInputChange={onUnitPriceInputChange}
            onUnitPriceChange={onUnitPriceChange}
            disabled={disabled}
            required={unitPriceRequired}
          />
        ) : null}
      </div>
    </AdminRecordFormGrid>
  );
}