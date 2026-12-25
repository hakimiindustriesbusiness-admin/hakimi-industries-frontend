"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { AdminSelect } from "@/components/shared/admin-select";
import { FormField } from "@/components/ui/form-field";
import { ProductSubcategorySelect } from "@/features/admin/products/catalog/components/product-subcategory-select";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import { ParentCategorySelect } from "@/features/admin/products/categories/components/parent-category-select";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";

interface VariantProductCascadeSelectorProps {
  categoryId: string;
  subcategoryId: string;
  productId: string;
  onCategoryIdChange: (categoryId: string) => void;
  onSubcategoryIdChange: (subcategoryId: string) => void;
  onProductIdChange: (productId: string) => void;
  categoryError?: string;
  subcategoryError?: string;
  productError?: string;
  disabled?: boolean;
}

export function VariantProductCascadeSelector({
  categoryId,
  subcategoryId,
  productId,
  onCategoryIdChange,
  onSubcategoryIdChange,
  onProductIdChange,
  categoryError,
  subcategoryError,
  productError,
  disabled,
}: VariantProductCascadeSelectorProps) {
  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options", "variant-product"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !disabled,
  });

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options", "variant-product"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        perPage: 200,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !disabled,
  });

  const mainCategories = mainCategoriesQuery.data?.data ?? [];
  const subcategories = subcategoriesQuery.data?.data ?? [];

  const filteredSubcategories = useMemo(() => {
    if (!categoryId) return [];
    return subcategories.filter(
      (item) => item.parent?._id === categoryId || item.parentId === categoryId
    );
  }, [categoryId, subcategories]);

  const productsQuery = useQuery({
    queryKey: ["products", "variant-pick", categoryId, subcategoryId],
    queryFn: () =>
      productsService.list({
        categoryId,
        subcategoryId,
        status: "active",
        perPage: 100,
        sort: "name",
        order: "asc",
      }),
    enabled: Boolean(categoryId && subcategoryId) && !disabled,
  });

  const productOptions = useMemo(() => {
    const rows = productsQuery.data?.data ?? [];
    return rows.map((product) => ({
      value: product._id,
      label: `${product.name} · ${product.productCode}`,
    }));
  }, [productsQuery.data?.data]);

  const selectedProduct = productsQuery.data?.data?.find((row) => row._id === productId);

  return (
    <div className="admin-variant-product-cascade">
      <FormField label="Main category" error={categoryError} required>
        <ParentCategorySelect
          value={categoryId}
          options={mainCategories}
          isLoading={mainCategoriesQuery.isLoading}
          hasError={!!categoryError}
          disabled={disabled}
          onChange={(event) => {
            onCategoryIdChange(event.target.value);
            onSubcategoryIdChange("");
            onProductIdChange("");
          }}
        />
      </FormField>
      <FormField label="Subcategory" error={subcategoryError} required>
        <ProductSubcategorySelect
          value={subcategoryId}
          options={filteredSubcategories}
          isLoading={subcategoriesQuery.isLoading}
          hasError={!!subcategoryError}
          disabled={disabled || !categoryId}
          onChange={(event) => {
            onSubcategoryIdChange(event.target.value);
            onProductIdChange("");
          }}
        />
      </FormField>
      <FormField label="Product" error={productError} required>
        <AdminSelect
          value={productId}
          onChange={(event) => onProductIdChange(event.target.value)}
          options={productOptions}
          placeholder={
            !subcategoryId
              ? "Select subcategory first"
              : productsQuery.isLoading
                ? "Loading products…"
                : productOptions.length === 0
                  ? "No active products in this subcategory"
                  : "Select product"
          }
          isLoading={productsQuery.isLoading}
          hasError={!!productError}
          disabled={disabled || !subcategoryId}
        />
      </FormField>
      {selectedProduct ? (
        <p className="admin-variant-product-cascade__code">
          Product code: <strong>{selectedProduct.productCode}</strong>
        </p>
      ) : null}
    </div>
  );
}