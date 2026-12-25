"use client";

import { useEffect, useMemo, useRef } from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { useSearchParams } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm, useWatch } from "react-hook-form";
import {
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
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRoutes } from "@/config/admin-routes.config";
import { ApiError } from "@/lib/api/api-error";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import { ProductSubcategorySelect } from "@/features/admin/products/catalog/components/product-subcategory-select";
import { ParentCategorySelect } from "@/features/admin/products/categories/components/parent-category-select";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import {
  SpecificationAttributesEditor,
  type SpecificationAttributesEditorHandle,
} from "@/features/admin/products/specifications/components/specification-attributes-editor";
import { SpecificationViewContent } from "@/features/admin/products/specifications/components/specification-view-content";
import {
  emptySpecificationAttribute,
  productSpecificationFormSchema,
  type ProductSpecificationFormValues,
} from "@/features/admin/products/specifications/schemas/product-specification.schema";
import { productSpecificationsService } from "@/features/admin/products/specifications/services/product-specifications.service";
import { SpecificationFieldsDisplay } from "@/features/admin/products/specifications/components/specification-fields-display";
import { SPECIFICATION_UI } from "@/lib/constants/specification-ui.constants";

function listHref() {
  return adminRoutes.productsSpecifications;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add specifications";
  if (mode === "edit") return "Edit specifications";
  return "Specification details";
}

interface SpecificationRecordPanelProps {
  mode: AdminRecordMode;
  specificationId?: string;
}

export function SpecificationRecordPanel({ mode, specificationId }: SpecificationRecordPanelProps) {
  const searchParams = useSearchParams();
  const resetToken = searchParams.get("reset");
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";
  const attributesEditorRef = useRef<SpecificationAttributesEditorHandle>(null);

  const specificationQuery = useQuery({
    queryKey: ["product-specifications", specificationId],
    queryFn: () => productSpecificationsService.getById(specificationId!),
    enabled: !isCreate && Boolean(specificationId),
  });

  const mainCategoriesQuery = useQuery({
    queryKey: ["categories", "main-options", "spec-form"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !isView,
  });

  const subcategoriesQuery = useQuery({
    queryKey: ["categories", "sub-options", "spec-form"],
    queryFn: () =>
      categoriesService.list({
        level: "subcategory",
        perPage: 200,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !isView,
  });

  const specification = specificationQuery.data?.data;
  const mainCategories = mainCategoriesQuery.data?.data ?? [];
  const subcategories = subcategoriesQuery.data?.data ?? [];

  const form = useForm<ProductSpecificationFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(productSpecificationFormSchema),
    defaultValues: {
      categoryId: "",
      subcategoryId: "",
      status: "active",
      attributes: [emptySpecificationAttribute(1)],
    },
  });

  const categoryId = useWatch({ control: form.control, name: "categoryId" });
  const subcategoryId = useWatch({ control: form.control, name: "subcategoryId" });
  const attributes = useWatch({ control: form.control, name: "attributes" }) ?? [];

  const filteredSubcategories = useMemo(
    () =>
      categoryId
        ? subcategories.filter(
            (item) => item.parent?._id === categoryId || item.parentId === categoryId
          )
        : [],
    [subcategories, categoryId]
  );

  const subcategoryName =
    subcategories.find((item) => item._id === (specification?.subcategoryId ?? subcategoryId))?.name ??
    specification?.subcategory?.name ??
    "";

  const categoryName =
    mainCategories.find((item) => item._id === (specification?.categoryId ?? categoryId))?.name ??
    specification?.category?.name ??
    "";

  const existingForSubcategoryQuery = useQuery({
    queryKey: ["product-specifications", "by-subcategory", subcategoryId],
    queryFn: async () => {
      try {
        return await productSpecificationsService.getBySubcategory(subcategoryId);
      } catch (error) {
        if (error instanceof ApiError && error.status === 404) {
          return { success: true as const, message: "", data: null };
        }
        throw error;
      }
    },
    enabled: isCreate && Boolean(subcategoryId),
  });

  const duplicateExists =
    isCreate &&
    Boolean(existingForSubcategoryQuery.data?.data) &&
    existingForSubcategoryQuery.data?.data?.status === "active";

  useEffect(() => {
    if (!isCreate || !resetToken) return;
    form.reset({
      categoryId: "",
      subcategoryId: "",
      status: "active",
      attributes: [emptySpecificationAttribute(1)],
    });
  }, [isCreate, resetToken, form]);

  useEffect(() => {
    if (!specification || isCreate) return;
    form.reset({
      categoryId: specification.categoryId,
      subcategoryId: specification.subcategoryId,
      status: specification.status,
      attributes: specification.attributes.map((attribute) => ({
        ...attribute,
        placeholder: attribute.placeholder ?? "",
        unit: attribute.unit ?? "",
        options: attribute.options ?? [],
      })),
    });
  }, [specification, isCreate, form]);

  useEffect(() => {
    if (isView || isEdit) return;
    if (subcategoriesQuery.isLoading || subcategoriesQuery.isFetching) return;
    const currentSub = form.getValues("subcategoryId");
    if (!categoryId || !currentSub) return;
    const stillValid = filteredSubcategories.some((item) => item._id === currentSub);
    if (!stillValid) {
      form.setValue("subcategoryId", "", { shouldValidate: true });
    }
  }, [
    categoryId,
    filteredSubcategories,
    form,
    isEdit,
    isView,
    subcategoriesQuery.isFetching,
    subcategoriesQuery.isLoading,
  ]);

  const editCurrentSubcategory = useMemo(() => {
    if (!isEdit || !specification) return undefined;
    if (specification.subcategory?._id) {
      return {
        _id: specification.subcategory._id,
        name: specification.subcategory.name,
      };
    }
    if (!specification.subcategoryId) return undefined;
    const fromList = subcategories.find((item) => item._id === specification.subcategoryId);
    return {
      _id: specification.subcategoryId,
      name: fromList?.name ?? (subcategoryName || "Selected subcategory"),
    };
  }, [isEdit, specification, subcategories, subcategoryName]);

  const createMutation = useMutation({
    mutationFn: (values: ProductSpecificationFormValues) =>
      productSpecificationsService.create(values),
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["product-specifications"] });
      toastSuccess("Specifications created.");
      goTo(adminRoutes.productSpecificationView(response.data._id));
    },
    onError: (error) => showApiErrorToast(error, "Unable to create specifications."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: ProductSpecificationFormValues) =>
      productSpecificationsService.update(specificationId!, values),
    onSuccess: (response) => {
      void queryClient.invalidateQueries({ queryKey: ["product-specifications"] });
      toastSuccess("Specifications updated.");
      goTo(adminRoutes.productSpecificationView(response.data._id));
    },
  });

  const submitValues = (values: ProductSpecificationFormValues) => {
    if (isCreate) {
      createMutation.mutate(values);
    } else {
      updateMutation.mutate(values);
    }
  };

  const loadError =
    specificationQuery.error instanceof ApiError
      ? specificationQuery.error.message
      : specificationQuery.isError
        ? "Unable to load specifications."
        : null;

  const headerActions =
    isView && specificationId ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.productSpecificationEdit(specificationId)}
        label="Edit specifications"
      />
    ) : undefined;

  const formId = isCreate ? "create-specification-form" : "edit-specification-form";

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      backHref={
        isView || isCreate ? listHref() : adminRoutes.productSpecificationView(specificationId!)
      }
      actions={headerActions}
    >
      {!isCreate && specificationQuery.isLoading && <Skeleton className="admin-record-skeleton" />}
      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && specification && (
        <SpecificationViewContent
          specification={specification}
          categoryName={categoryName || "—"}
          subcategoryName={subcategoryName || "—"}
        />
      )}

      {(isCreate || isEdit) && (isCreate || specification) && (
        <AdminRecordPanel>
          <form
            id={formId}
            className="admin-record-form"
            noValidate
            onSubmit={form.handleSubmit((values) => {
              if (duplicateExists) return;
              submitValues(values);
            })}
          >
            <div className="admin-product-record-form-sections">
              <ProductFormSection title="Subcategory selection">
                <AdminRecordFormGrid>
                  <FormField
                    label="Main category"
                    error={form.formState.errors.categoryId?.message}
                    required
                  >
                    <Controller
                      control={form.control}
                      name="categoryId"
                      render={({ field }) => (
                        <ParentCategorySelect
                          name={field.name}
                          ref={field.ref}
                          value={field.value}
                          onBlur={field.onBlur}
                          options={mainCategories}
                          disabled={isEdit}
                          hasError={!!form.formState.errors.categoryId}
                          isLoading={mainCategoriesQuery.isLoading}
                          onChange={(event) => {
                            field.onChange(event);
                            if (!isEdit) {
                              form.setValue("subcategoryId", "", {
                                shouldValidate: true,
                                shouldDirty: true,
                              });
                            }
                          }}
                        />
                      )}
                    />
                  </FormField>
                  <FormField
                    label="Subcategory"
                    error={form.formState.errors.subcategoryId?.message}
                    required
                  >
                    <Controller
                      control={form.control}
                      name="subcategoryId"
                      render={({ field }) => (
                        <ProductSubcategorySelect
                          name={field.name}
                          ref={field.ref}
                          value={field.value}
                          onBlur={field.onBlur}
                          options={filteredSubcategories}
                          currentSubcategory={editCurrentSubcategory}
                          disabled={isEdit || !categoryId}
                          hasError={!!form.formState.errors.subcategoryId}
                          isLoading={subcategoriesQuery.isLoading}
                          onChange={field.onChange}
                        />
                      )}
                    />
                  </FormField>
                  {isEdit ? (
                    <FormField label="Status">
                      <AdminActiveStatusSwitch
                        checked={form.watch("status") === "active"}
                        onCheckedChange={(checked) =>
                          form.setValue("status", checked ? "active" : "inactive", {
                            shouldDirty: true,
                          })
                        }
                      />
                    </FormField>
                  ) : null}
                </AdminRecordFormGrid>
                {duplicateExists ? (
                  <p className="admin-spec-duplicate-notice" role="alert">
                    An active specification configuration already exists for this subcategory. Open
                    the existing record to edit it instead of creating a duplicate.
                  </p>
                ) : null}
              </ProductFormSection>

              <ProductFormSection
                title={SPECIFICATION_UI.sectionTitle}
                actions={
                  <button
                    type="button"
                    className="admin-spec-attributes-add admin-spec-attributes-add--header"
                    disabled={createMutation.isPending || updateMutation.isPending}
                    onClick={() => attributesEditorRef.current?.addAttribute()}
                  >
                    <HiOutlinePlus className="h-4 w-4" aria-hidden />
                    {SPECIFICATION_UI.addField}
                  </button>
                }
              >
                <SpecificationAttributesEditor
                  ref={attributesEditorRef}
                  attributes={attributes}
                  errors={form.formState.errors.attributes}
                  onAttributesChange={(next) =>
                    form.setValue("attributes", next, { shouldValidate: true, shouldDirty: true })
                  }
                />
              </ProductFormSection>

              <ProductFormSection
                title={SPECIFICATION_UI.previewTitle}
                description={SPECIFICATION_UI.previewSubtitle}
                className="admin-spec-preview-form-section"
              >
                <SpecificationFieldsDisplay
                  attributes={attributes}
                  emptyMessage="Add at least one specification field above to preview it here."
                />
              </ProductFormSection>
            </div>

            <AdminRecordFormActions
              cancelHref={listHref()}
              formId={formId}
              submitLabel={isCreate ? "Create specifications" : "Save specifications"}
              isLoading={createMutation.isPending || updateMutation.isPending}
              submitDisabled={isCreate && duplicateExists}
            />
          </form>
        </AdminRecordPanel>
      )}

    </AdminRecordPage>
  );
}