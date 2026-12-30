"use client";

import { useCallback, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Controller, useForm } from "react-hook-form";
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
import { BusinessCategoryViewContent } from "@/features/admin/contact-management/business-categories/components/business-category-view-content";
import {
  businessCategoryCreateFormSchema,
  businessCategoryEditFormSchema,
  type BusinessCategoryCreateFormValues,
  type BusinessCategoryEditFormValues,
} from "@/features/admin/contact-management/business-categories/schemas/business-category.schema";
import { businessCategoriesService } from "@/features/admin/contact-management/business-categories/services/business-categories.service";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRoutes } from "@/config/admin-routes.config";
import {
  BUSINESS_CATEGORIES_MODULE_ID,
  BUSINESS_CATEGORIES_QUERY_KEY,
} from "@/lib/constants/business-categories.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { useSuggestedSortOrder } from "@/hooks/use-suggested-sort-order";
import type { BusinessCategory } from "@/features/admin/contact-management/business-categories/types/business-category.types";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";

const FORM_ID = "business-category-form";

const CREATE_DEFAULTS: BusinessCategoryCreateFormValues = {
  name: "",
  description: "",
  sortOrder: 1,
  status: "active",
};

function listHref() {
  return adminRoutes.businessCategories;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add Business Category";
  if (mode === "edit") return "Edit Business Category";
  return "Business category";
}

interface BusinessCategoryRecordPanelProps {
  mode: AdminRecordMode;
  categoryId?: string;
}

export function BusinessCategoryRecordPanel({ mode, categoryId }: BusinessCategoryRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const { canCreate, canEdit, canView, isReady } = useAdminModuleAccess(
    BUSINESS_CATEGORIES_MODULE_ID
  );

  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const getBusinessCategorySortOrder = useCallback(
    (row: BusinessCategory) => row.sortOrder,
    []
  );

  const { suggestedSortOrder, isReady: isSortOrderReady } = useSuggestedSortOrder({
    enabled: isCreate,
    listCacheKeyPrefix: [BUSINESS_CATEGORIES_QUERY_KEY],
    getSortOrder: getBusinessCategorySortOrder,
    remoteHighestRow: () =>
      businessCategoriesService.list({
        page: 1,
        perPage: 1,
        sort: "sortOrder",
        order: "desc",
      }),
    remoteQueryKey: [BUSINESS_CATEGORIES_QUERY_KEY, "sort-order-highest"],
  });

  const categoryQuery = useQuery({
    queryKey: [BUSINESS_CATEGORIES_QUERY_KEY, categoryId],
    queryFn: () => businessCategoriesService.getById(categoryId!),
    enabled: !isCreate && Boolean(categoryId),
  });

  const category = categoryQuery.data?.data;

  const createForm = useForm<BusinessCategoryCreateFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(businessCategoryCreateFormSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  const editForm = useForm<BusinessCategoryEditFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(businessCategoryEditFormSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  useEffect(() => {
    if (!isCreate) return;
    createForm.reset(CREATE_DEFAULTS);
  }, [isCreate, createForm]);

  useEffect(() => {
    if (!isCreate || !isSortOrderReady || suggestedSortOrder === undefined) return;
    createForm.setValue("sortOrder", suggestedSortOrder, { shouldValidate: true });
  }, [isCreate, isSortOrderReady, suggestedSortOrder, createForm]);

  useEffect(() => {
    if (!category || isCreate) return;
    editForm.reset({
      name: category.name,
      description: category.description ?? "",
      sortOrder: category.sortOrder,
      status: category.status,
    });
  }, [category, isCreate, editForm]);

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [BUSINESS_CATEGORIES_QUERY_KEY] });
  };

  const createMutation = useMutation({
    mutationFn: (values: BusinessCategoryCreateFormValues) =>
      businessCategoriesService.create({
        name: values.name,
        description: values.description || undefined,
        sortOrder: values.sortOrder,
        status: values.status,
      }),
    onSuccess: () => {
      invalidateList();
      toastSuccess("Business category created.");
      goTo(listHref());
    },
    onError: (error) => showApiErrorToast(error, "Unable to create business category."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: BusinessCategoryEditFormValues) => {
      if (!categoryId) throw new Error("Missing category id.");
      return businessCategoriesService.update(categoryId, {
        name: values.name,
        description: values.description || undefined,
        sortOrder: values.sortOrder,
        status: values.status,
      });
    },
    onSuccess: () => {
      invalidateList();
      if (categoryId) {
        void queryClient.invalidateQueries({
          queryKey: [BUSINESS_CATEGORIES_QUERY_KEY, categoryId],
        });
      }
      toastSuccess("Business category updated.");
      if (categoryId) {
        goTo(adminRoutes.businessCategoryView(categoryId));
      }
    },
    onError: (error) => showApiErrorToast(error, "Unable to update business category."),
  });

  const loadError =
    categoryQuery.error instanceof ApiError
      ? categoryQuery.error.message
      : categoryQuery.isError
        ? "Unable to load business category."
        : null;

  const accessDenied =
    isReady &&
    ((isCreate && !canCreate) ||
      ((isEdit || isView) && !canView) ||
      (isEdit && !canEdit));

  if (accessDenied) {
    return (
      <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
        <ErrorState
          title="Access restricted"
          message="You do not have permission to open this page."
        />
      </AdminRecordPage>
    );
  }

  const cancelHref = isCreate
    ? listHref()
    : categoryId
      ? adminRoutes.businessCategoryView(categoryId)
      : listHref();

  const headerActions =
    isView && categoryId && canEdit ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.businessCategoryEdit(categoryId)}
        label="Edit category"
      />
    ) : undefined;

  if (!isCreate && categoryQuery.isLoading) {
    return (
      <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
        <Skeleton className="admin-record-skeleton" />
      </AdminRecordPage>
    );
  }

  if (!isCreate && loadError) {
    return (
      <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
        <ErrorState message={loadError} />
      </AdminRecordPage>
    );
  }

  if (isView && category) {
    return (
      <AdminRecordPage
        title={category.name || recordTitle(mode)}
        description={category.categoryCode ? `Code ${category.categoryCode}` : undefined}
        backHref={listHref()}
        actions={headerActions}
      >
        <BusinessCategoryViewContent category={category} />
      </AdminRecordPage>
    );
  }

  const activeForm = isCreate ? createForm : editForm;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = isCreate
    ? createForm.handleSubmit((values) => createMutation.mutate(values))
    : editForm.handleSubmit((values) => updateMutation.mutate(values));

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      description={
        !isCreate && category?.categoryCode ? `Code ${category.categoryCode}` : undefined
      }
      backHref={listHref()}
    >
      <AdminRecordPanel>
        <form id={FORM_ID} onSubmit={onSubmit} className="admin-record-form" noValidate>
          <ProductFormSection title="Category information">
            <AdminRecordFormGrid>
              {!isCreate && category?.categoryCode ? (
                <FormField label="Category code" className="admin-record-form-span-full">
                  <Input
                    value={category.categoryCode}
                    readOnly
                    disabled
                    className="admin-input-readonly"
                  />
                </FormField>
              ) : null}
              <FormField
                label="Name"
                error={activeForm.formState.errors.name?.message}
                required
                className="admin-record-form-span-full"
              >
                <Input
                  {...activeForm.register("name")}
                  disabled={isSaving}
                  hasError={!!activeForm.formState.errors.name}
                  autoFocus={isCreate}
                />
              </FormField>
              <FormField
                label="Description"
                error={activeForm.formState.errors.description?.message}
                className="admin-record-form-span-full"
              >
                <Textarea {...activeForm.register("description")} rows={4} disabled={isSaving} />
              </FormField>
              <div className="admin-record-form-span-full admin-product-category-row admin-product-category-row--triple">
                <FormField label="Sort order" error={activeForm.formState.errors.sortOrder?.message}>
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    disabled={isSaving}
                    {...activeForm.register("sortOrder", { valueAsNumber: true })}
                  />
                </FormField>
                <FormField
                  className="admin-record-form-toggle-field"
                  label="Status"
                  error={activeForm.formState.errors.status?.message}
                >
                  <Controller
                    control={activeForm.control}
                    name="status"
                    render={({ field }) => (
                      <AdminActiveStatusSwitch
                        checked={field.value === "active"}
                        onCheckedChange={(checked) =>
                          field.onChange(checked ? "active" : "inactive")
                        }
                        disabled={isSaving}
                      />
                    )}
                  />
                </FormField>
              </div>
            </AdminRecordFormGrid>
          </ProductFormSection>
          <AdminRecordFormActions
            formId={FORM_ID}
            cancelHref={cancelHref}
            submitLabel={isCreate ? "Create Category" : "Save changes"}
            isLoading={isSaving}
          />
        </form>
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}