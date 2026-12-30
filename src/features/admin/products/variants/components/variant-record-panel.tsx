"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { adminRoutes } from "@/config/admin-routes.config";
import { ApiError } from "@/lib/api/api-error";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { productsService } from "@/features/admin/products/catalog/services/products.service";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { VariantAttributesForm } from "@/features/admin/products/variants/components/variant-attributes-form";
import { VariantProductCascadeSelector } from "@/features/admin/products/variants/components/variant-product-selector";
import { VariantViewContent } from "@/features/admin/products/variants/components/variant-view-content";
import {
  productVariantCreateFormSchema,
  productVariantEditFormSchema,
  type ProductVariantCreateFormValues,
  type ProductVariantEditFormValues,
} from "@/features/admin/products/variants/schemas/product-variant.schema";
import { productVariantsService } from "@/features/admin/products/variants/services/product-variants.service";
import type { ProductVariant } from "@/features/admin/products/variants/types/product-variant.types";
import { useSuggestedSortOrder } from "@/hooks/use-suggested-sort-order";
import { ADMIN_SORT_ORDER_MIN_ZERO } from "@/lib/utils/admin-sort-order.utils";
import type { VariantAttributeValue } from "@/features/admin/products/variants/types/product-variant.types";
import {
  pruneHiddenAttributeValues,
  validateVariantAttributeValues,
  valueNotInCurrentOptions,
} from "@/features/admin/products/variants/utils/variant-attribute-form.utils";
function listHref() {
  return adminRoutes.productsVariants;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add variant";
  if (mode === "edit") return "Edit variant";
  return "Variant details";
}

interface VariantRecordPanelProps {
  mode: AdminRecordMode;
  variantId?: string;
  productId?: string;
}

export function VariantRecordPanel({ mode, variantId, productId: productIdProp }: VariantRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const [attributeValues, setAttributeValues] = useState<Record<string, VariantAttributeValue>>({});
  const [attributeErrors, setAttributeErrors] = useState<Record<string, string>>({});
  const variantQuery = useQuery({
    queryKey: ["product-variants", productIdProp, variantId],
    queryFn: () => productVariantsService.getById(productIdProp!, variantId!),
    enabled: !isCreate && Boolean(productIdProp && variantId),
  });

  const variant = variantQuery.data?.data;
  const resolvedProductId = isCreate ? undefined : variant?.productId ?? productIdProp;

  const productQuery = useQuery({
    queryKey: ["products", resolvedProductId, "variant-record"],
    queryFn: () => productsService.getById(resolvedProductId!),
    enabled: Boolean(resolvedProductId) && (isView || isEdit),
  });

  const createForm = useForm<ProductVariantCreateFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(productVariantCreateFormSchema),
    defaultValues: {
      categoryId: "",
      subcategoryId: "",
      productId: "",
      name: "",
      isDefault: false,
      sortOrder: 1,
      status: "active",
    },
  });

  const editForm = useForm<ProductVariantEditFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(productVariantEditFormSchema),
    defaultValues: {
      name: "",
      isDefault: false,
      sortOrder: 1,
      status: "active",
    },
  });

  const watchedProductId = isCreate ? createForm.watch("productId") : resolvedProductId;

  const getVariantSortOrder = useCallback((row: ProductVariant) => row.sortOrder, []);

  const {
    suggestedSortOrder: suggestedVariantSortOrder,
    isReady: isVariantSortOrderReady,
  } = useSuggestedSortOrder({
    enabled: isCreate && Boolean(watchedProductId),
    listCacheKeyPrefix: ["product-variants"],
    getSortOrder: getVariantSortOrder,
    min: ADMIN_SORT_ORDER_MIN_ZERO,
    filterRow: (row) => row.productId === watchedProductId,
    remoteHighestRow: () =>
      productVariantsService.list({
        page: 1,
        perPage: 1,
        productId: watchedProductId!,
        sort: "sortOrder",
        order: "desc",
      }),
    remoteQueryKey: ["product-variants", watchedProductId, "sort-order-highest"],
  });

  const specsQuery = useQuery({
    queryKey: ["product-variants", "specs", watchedProductId],
    queryFn: () => productVariantsService.getVariantSpecifications(watchedProductId!),
    enabled: Boolean(watchedProductId) && !isView,
  });

  const specAttributes = specsQuery.data?.data.attributes ?? [];

  const categoriesQuery = useQuery({
    queryKey: ["categories", "variant-view-names"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
      }),
    enabled: isView || isEdit,
  });

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub", "variant-view-names"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        perPage: 200,
        sort: "name",
        order: "asc",
      }),
    enabled: isView || isEdit,
  });

  const categoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of categoriesQuery.data?.data ?? []) {
      map.set(row._id, row.name);
    }
    return map;
  }, [categoriesQuery.data?.data]);

  const subcategoryNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const row of subcategoriesQuery.data?.data ?? []) {
      map.set(row._id, row.name);
    }
    return map;
  }, [subcategoriesQuery.data?.data]);

  useEffect(() => {
    if (!isCreate) return;
    createForm.reset({
      categoryId: "",
      subcategoryId: "",
      productId: "",
      name: "",
      isDefault: false,
      sortOrder: 1,
      status: "active",
    });
    setAttributeValues({});
    setAttributeErrors({});
  }, [isCreate, createForm]);

  useEffect(() => {
    if (!isCreate || !watchedProductId || !isVariantSortOrderReady) return;
    if (suggestedVariantSortOrder === undefined) return;
    createForm.setValue("sortOrder", suggestedVariantSortOrder, {
      shouldValidate: true,
    });
  }, [
    isCreate,
    watchedProductId,
    isVariantSortOrderReady,
    suggestedVariantSortOrder,
    createForm,
  ]);

  useEffect(() => {
    if (!variant || isCreate) return;
    editForm.reset({
      name: variant.name,
      isDefault: variant.isDefault,
      sortOrder: variant.sortOrder,
      status: variant.status,
    });
    setAttributeValues({ ...variant.attributes });
  }, [variant, isCreate, editForm]);

  useEffect(() => {
    if (!watchedProductId || isView) return;
    if (isEdit && variant && watchedProductId === variant.productId) return;
    if (isCreate) {
      setAttributeValues({});
      setAttributeErrors({});
    }
  }, [watchedProductId, isCreate, isEdit, isView, variant]);

  const product = productQuery.data?.data ?? variant?.product;
  const productName = product?.name ?? "—";
  const productCode = product?.productCode ?? "—";
  const resolvedCategoryId = product?.categoryId ?? variant?.categoryId;
  const resolvedSubcategoryId = product?.subcategoryId ?? variant?.subcategoryId;
  const categoryName =
    variant?.category?.name ??
    (resolvedCategoryId ? categoryNameById.get(resolvedCategoryId) : undefined) ??
    "—";
  const subcategoryName =
    variant?.subcategory?.name ??
    (resolvedSubcategoryId ? subcategoryNameById.get(resolvedSubcategoryId) : undefined) ??
    "—";

  const createMutation = useMutation({
    mutationFn: (values: ProductVariantCreateFormValues) =>
      productVariantsService.create(values.productId, {
        categoryId: values.categoryId,
        subcategoryId: values.subcategoryId,
        productId: values.productId,
        variantName: values.name,
        isDefault: values.isDefault,
        sortOrder: values.sortOrder,
        status: values.status,
        attributes: pruneHiddenAttributeValues(specAttributes, attributeValues),
      }),
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["product-variants"] });
      toastSuccess(
        response.data.variantCode
          ? `Variant created. Code: ${response.data.variantCode}`
          : "Variant created."
      );
      goTo(listHref());
    },
    onError: (error) => showApiErrorToast(error, "Unable to create variant."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: ProductVariantEditFormValues) => {
      const categoryId = resolvedCategoryId ?? variant?.categoryId ?? product?.categoryId ?? "";
      const subcategoryId =
        resolvedSubcategoryId ?? variant?.subcategoryId ?? product?.subcategoryId ?? "";
      const productId = resolvedProductId ?? variant?.productId ?? "";
      return productVariantsService.update(productId, variantId!, {
        categoryId,
        subcategoryId,
        productId,
        variantName: values.name,
        isDefault: values.isDefault,
        sortOrder: values.sortOrder,
        status: values.status,
        attributes: pruneHiddenAttributeValues(specAttributes, attributeValues),
      });
    },
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["product-variants"] });
      toastSuccess("Variant updated.");
      goTo(adminRoutes.productVariantView(response.data.productId, response.data._id));
    },
    onError: (error) => showApiErrorToast(error, "Unable to update variant."),
  });

  const hasStaleValues = useMemo(() => {
    return specAttributes.some((attribute) => {
      const value = attributeValues[attribute.code];
      if (value === undefined || value === "") return false;
      return valueNotInCurrentOptions(attribute, value, attributeValues);
    });
  }, [specAttributes, attributeValues]);

  const submitMeta = (values: ProductVariantCreateFormValues | ProductVariantEditFormValues) => {
    const validationErrors = validateVariantAttributeValues(specAttributes, attributeValues);
    setAttributeErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;
    if (hasStaleValues) {
      showApiErrorToast(
        new Error("Update invalid attribute values before saving."),
        "Some saved values are no longer valid."
      );
      return;
    }
    if (isCreate) {
      createMutation.mutate(values as ProductVariantCreateFormValues);
      return;
    }
    updateMutation.mutate(values as ProductVariantEditFormValues);
  };

  const loadError =
    variantQuery.error instanceof ApiError
      ? variantQuery.error.message
      : variantQuery.isError
        ? "Unable to load variant."
        : null;

  const headerActions =
    isView && variantId && productIdProp ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.productVariantEdit(productIdProp, variantId)}
        label="Edit variant"
      />
    ) : undefined;

  const formId = isCreate ? "create-variant-form" : "edit-variant-form";
  const submitDisabled =
    specsQuery.isLoading ||
    (Boolean(watchedProductId) && specAttributes.length === 0 && specsQuery.isSuccess);

  if (!isCreate && !productIdProp) {
    return (
      <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
        <ErrorState message="Missing product context for this variant. Open the variant from the listing." />
      </AdminRecordPage>
    );
  }

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      backHref={
        isView || isCreate
          ? listHref()
          : adminRoutes.productVariantView(productIdProp!, variantId!)
      }
      actions={headerActions}
    >
      {!isCreate && variantQuery.isLoading && <Skeleton className="admin-record-skeleton" />}
      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && variant && (
        <VariantViewContent
          variant={variant}
          productName={productName}
          productCode={productCode}
          categoryName={categoryName}
          subcategoryName={subcategoryName}
        />
      )}

      {(isCreate || isEdit) && (isCreate || variant) && (
        <AdminRecordPanel>
          <form
            id={formId}
            className="admin-record-form"
            noValidate
            onSubmit={
              isCreate
                ? createForm.handleSubmit(submitMeta)
                : editForm.handleSubmit(submitMeta)
            }
          >
            <div className="admin-product-record-form-sections">
              <ProductFormSection title="Product information">
                {isCreate ? (
                  <AdminRecordFormGrid className="admin-record-form-span-full">
                    <div className="admin-record-form-span-full">
                      <VariantProductCascadeSelector
                        categoryId={createForm.watch("categoryId")}
                        subcategoryId={createForm.watch("subcategoryId")}
                        productId={createForm.watch("productId")}
                        categoryError={createForm.formState.errors.categoryId?.message}
                        subcategoryError={createForm.formState.errors.subcategoryId?.message}
                        productError={createForm.formState.errors.productId?.message}
                        onCategoryIdChange={(value) => {
                          createForm.setValue("categoryId", value, { shouldValidate: true });
                          createForm.setValue("subcategoryId", "", { shouldValidate: true });
                          createForm.setValue("productId", "", { shouldValidate: true });
                        }}
                        onSubcategoryIdChange={(value) => {
                          createForm.setValue("subcategoryId", value, { shouldValidate: true });
                          createForm.setValue("productId", "", { shouldValidate: true });
                        }}
                        onProductIdChange={(value) => {
                          createForm.setValue("productId", value, { shouldValidate: true });
                        }}
                      />
                    </div>
                  </AdminRecordFormGrid>
                ) : (
                  <AdminRecordFieldGrid className="admin-record-field-grid--view">
                    <AdminRecordField label="Product name" value={productName} />
                    <AdminRecordField label="Product code" value={productCode} />
                    <AdminRecordField label="Category" value={categoryName} />
                    <AdminRecordField label="Subcategory" value={subcategoryName} />
                    <AdminRecordField label="Variant code" value={variant?.variantCode ?? "—"} />
                  </AdminRecordFieldGrid>
                )}
              </ProductFormSection>

              <ProductFormSection title="Variant information">
                {isCreate ? (
                  <AdminRecordFormGrid>
                    <FormField
                      label="Variant name"
                      error={createForm.formState.errors.name?.message}
                      required
                    >
                      <Input
                        {...createForm.register("name")}
                        placeholder="e.g. SS 304 · 6 × 25 mm"
                      />
                    </FormField>
                    <FormField label="Sort order" error={createForm.formState.errors.sortOrder?.message}>
                      <Input
                        type="number"
                        {...createForm.register("sortOrder", { valueAsNumber: true })}
                      />
                    </FormField>
                    <FormField label="Default variant">
                      <Controller
                        control={createForm.control}
                        name="isDefault"
                        render={({ field }) => (
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            label="Set as default variant for this product"
                          />
                        )}
                      />
                    </FormField>
                    <FormField label="Status">
                      <Controller
                        control={createForm.control}
                        name="status"
                        render={({ field }) => (
                          <AdminActiveStatusSwitch
                            checked={field.value === "active"}
                            onCheckedChange={(checked) =>
                              field.onChange(checked ? "active" : "inactive")
                            }
                          />
                        )}
                      />
                    </FormField>
                  </AdminRecordFormGrid>
                ) : (
                  <AdminRecordFormGrid>
                    <FormField label="Variant name" error={editForm.formState.errors.name?.message} required>
                      <Input {...editForm.register("name")} placeholder="e.g. SS 304 · 6 × 25 mm" />
                    </FormField>
                    <FormField label="Sort order" error={editForm.formState.errors.sortOrder?.message}>
                      <Input
                        type="number"
                        {...editForm.register("sortOrder", { valueAsNumber: true })}
                      />
                    </FormField>
                    <FormField label="Default variant">
                      <Controller
                        control={editForm.control}
                        name="isDefault"
                        render={({ field }) => (
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            label="Set as default variant for this product"
                          />
                        )}
                      />
                    </FormField>
                    <FormField label="Status">
                      <Controller
                        control={editForm.control}
                        name="status"
                        render={({ field }) => (
                          <AdminActiveStatusSwitch
                            checked={field.value === "active"}
                            onCheckedChange={(checked) =>
                              field.onChange(checked ? "active" : "inactive")
                            }
                          />
                        )}
                      />
                    </FormField>
                  </AdminRecordFormGrid>
                )}
              </ProductFormSection>

              <ProductFormSection title="Variant specifications">
                {!watchedProductId ? (
                  <p className="admin-spec-view-empty">Select a product to load specification fields.</p>
                ) : specsQuery.isLoading ? (
                  <Skeleton className="admin-record-skeleton admin-record-skeleton--compact" />
                ) : specsQuery.isError ? (
                  <ErrorState message="Unable to load specification configuration for this product." />
                ) : specAttributes.length === 0 ? (
                  <ErrorState
                    title="No specifications configured"
                    message="This product's subcategory has no active specification fields. Configure specifications before adding variants."
                  />
                ) : (
                  <VariantAttributesForm
                    attributes={specAttributes}
                    values={attributeValues}
                    errors={attributeErrors}
                    disabled={updateMutation.isPending || createMutation.isPending}
                    onChange={(code, value) => {
                      setAttributeValues((current) => {
                        const next = { ...current, [code]: value };
                        return pruneHiddenAttributeValues(specAttributes, next);
                      });
                      setAttributeErrors((current) => {
                        if (!(code in current)) return current;
                        const { [code]: _removed, ...rest } = current;
                        return rest;
                      });
                    }}
                  />
                )}
              </ProductFormSection>
            </div>

            <AdminRecordFormActions
              cancelHref={listHref()}
              formId={formId}
              submitLabel={isCreate ? "Save variant" : "Save changes"}
              isLoading={createMutation.isPending || updateMutation.isPending}
              submitDisabled={submitDisabled}
            />
          </form>
        </AdminRecordPanel>
      )}
    </AdminRecordPage>
  );
}