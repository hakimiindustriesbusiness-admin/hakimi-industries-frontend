"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { CategorySortOrderStepper } from "@/features/admin/products/categories/components/category-sort-order-stepper";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
  AdminRecordViewSection,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { adminRoutes } from "@/config/admin-routes.config";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import { Badge } from "@/components/ui/badge";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { toastSuccess } from "@/lib/feedback/toast";
import { ApiError } from "@/lib/api/api-error";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { categoriesService } from "@/features/admin/products/categories/services/categories.service";
import {
  createMainCategoryFormSchema,
  createSubCategoryFormSchema,
  editMainCategoryFormSchema,
  editSubCategoryFormSchema,
  type CreateMainCategoryFormValues,
  type CreateSubCategoryFormValues,
  type EditMainCategoryFormValues,
  type EditSubCategoryFormValues,
} from "@/features/admin/products/categories/schemas/category.schema";
import {
  storedMediaToCategoryImage,
} from "@/features/admin/products/categories/utils/category.mapper";
import type { StoredMediaObject } from "@/types/media.types";
import type { PublicCategoryDetail } from "@/features/admin/products/categories/types/category.types";
import { useSuggestedSortOrder } from "@/hooks/use-suggested-sort-order";
import { ADMIN_SORT_ORDER_MIN_ONE } from "@/lib/utils/admin-sort-order.utils";
import { CategoryTableImage } from "@/features/admin/products/categories/components/category-table-image";
import { CategoryViewImage } from "@/features/admin/products/categories/components/category-view-image";
import { ParentCategorySelect } from "@/features/admin/products/categories/components/parent-category-select";

export type CategoryCatalog = "main" | "sub";

function listHref(catalog: CategoryCatalog): string {
  return catalog === "main" ? adminRoutes.productsCategories : adminRoutes.productsSubCategories;
}

function viewHref(catalog: CategoryCatalog, categoryId: string): string {
  return catalog === "main"
    ? adminRoutes.productCategoryView(categoryId)
    : adminRoutes.productSubCategoryView(categoryId);
}

function editHref(catalog: CategoryCatalog, categoryId: string): string {
  return catalog === "main"
    ? adminRoutes.productCategoryEdit(categoryId)
    : adminRoutes.productSubCategoryEdit(categoryId);
}

function recordTitle(catalog: CategoryCatalog, mode: AdminRecordMode): string {
  const noun = catalog === "main" ? "category" : "subcategory";
  if (mode === "create") return `Create ${noun}`;
  if (mode === "edit") return `Edit ${noun}`;
  return `View ${noun}`;
}

function imageToFormValue(
  image: { key: string; url: string } | null | undefined
): StoredMediaObject | null {
  if (!image?.key || !image.url) return null;
  return { key: image.key, url: image.url };
}

const CREATE_MAIN_DEFAULTS: CreateMainCategoryFormValues = {
  name: "",
  description: "",
  sortOrder: ADMIN_SORT_ORDER_MIN_ONE,
  image: null,
};

const CREATE_SUB_DEFAULTS: CreateSubCategoryFormValues = {
  name: "",
  parentId: "",
  description: "",
  sortOrder: ADMIN_SORT_ORDER_MIN_ONE,
  image: null,
};

interface CategoryRecordPanelProps {
  catalog: CategoryCatalog;
  mode: AdminRecordMode;
  categoryId?: string;
}

export function CategoryRecordPanel({ catalog, mode, categoryId }: CategoryRecordPanelProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";
  const isMain = catalog === "main";

  const categoryQuery = useQuery({
    queryKey: ["categories", categoryId],
    queryFn: () => categoriesService.getById(categoryId!),
    enabled: !isCreate && Boolean(categoryId),
  });

  const mainParentsQuery = useQuery({
    queryKey: ["categories", "main-options"],
    queryFn: () =>
      categoriesService.list({
        level: "main",
        perPage: 100,
        sort: "name",
        order: "asc",
        isActive: true,
      }),
    enabled: !isMain && (mode === "create" || mode === "edit"),
  });

  const category = categoryQuery.data?.data;
  const parentOptions = mainParentsQuery.data?.data ?? [];

  const serverImageKey = category?.image?.key ?? null;
  const [hiddenServerImageKeys, setHiddenServerImageKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const createMainForm = useForm<CreateMainCategoryFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(createMainCategoryFormSchema),
    defaultValues: CREATE_MAIN_DEFAULTS,
  });

  const createSubForm = useForm<CreateSubCategoryFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(createSubCategoryFormSchema),
    defaultValues: CREATE_SUB_DEFAULTS,
  });

  const watchedCreateParentId = useWatch({
    control: createSubForm.control,
    name: "parentId",
  });

  const getCategorySortOrder = useCallback((row: PublicCategoryDetail) => row.sortOrder, []);

  const {
    suggestedSortOrder: suggestedMainSortOrder,
    isReady: isMainSortOrderReady,
  } = useSuggestedSortOrder({
    enabled: isCreate && isMain,
    listCacheKeyPrefix: ["categories", "main"],
    getSortOrder: getCategorySortOrder,
    remoteHighestRow: () =>
      categoriesService.list({
        level: "main",
        page: 1,
        perPage: 1,
        sort: "sortOrder",
        order: "desc",
      }),
    remoteQueryKey: ["categories", "main", "sort-order-highest"],
  });

  const {
    suggestedSortOrder: suggestedSubSortOrder,
    isReady: isSubSortOrderReady,
  } = useSuggestedSortOrder({
    enabled: isCreate && !isMain && Boolean(watchedCreateParentId),
    listCacheKeyPrefix: ["categories", "sub"],
    getSortOrder: getCategorySortOrder,
    filterRow: (row) => row.parentId === watchedCreateParentId,
    remoteHighestRow: () =>
      categoriesService.list({
        level: "subcategory",
        parentId: watchedCreateParentId,
        page: 1,
        perPage: 1,
        sort: "sortOrder",
        order: "desc",
      }),
    remoteQueryKey: ["categories", "sub", watchedCreateParentId, "sort-order-highest"],
  });

  const editMainForm = useForm<EditMainCategoryFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(editMainCategoryFormSchema),
    defaultValues: {
      name: "",
      description: "",
      sortOrder: 0,
      image: null,
      isActive: true,
    },
  });

  const editSubForm = useForm<EditSubCategoryFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(editSubCategoryFormSchema),
    defaultValues: {
      name: "",
      parentId: "",
      description: "",
      sortOrder: 0,
      image: null,
      isActive: true,
    },
  });

  useEffect(() => {
    if (!isCreate) {
      return;
    }
    setHiddenServerImageKeys(new Set());
    if (isMain) {
      createMainForm.reset(CREATE_MAIN_DEFAULTS);
    } else {
      createSubForm.reset(CREATE_SUB_DEFAULTS);
    }
  }, [isCreate, isMain, pathname, createMainForm, createSubForm]);

  useEffect(() => {
    if (!isCreate || !isMain || !isMainSortOrderReady || suggestedMainSortOrder === undefined) {
      return;
    }
    createMainForm.setValue("sortOrder", suggestedMainSortOrder, { shouldValidate: true });
  }, [isCreate, isMain, isMainSortOrderReady, suggestedMainSortOrder, createMainForm]);

  useEffect(() => {
    if (
      !isCreate ||
      isMain ||
      !watchedCreateParentId ||
      !isSubSortOrderReady ||
      suggestedSubSortOrder === undefined
    ) {
      return;
    }
    createSubForm.setValue("sortOrder", suggestedSubSortOrder, { shouldValidate: true });
  }, [
    isCreate,
    isMain,
    watchedCreateParentId,
    isSubSortOrderReady,
    suggestedSubSortOrder,
    createSubForm,
  ]);

  useEffect(() => {
    if (mode !== "edit" || !category) {
      return;
    }
    setHiddenServerImageKeys(new Set());
    if (isMain) {
      editMainForm.reset({
        name: category.name,
        description: category.description ?? "",
        sortOrder: category.sortOrder,
        image: imageToFormValue(category.image),
        isActive: category.isActive,
      });
    } else {
      editSubForm.reset({
        name: category.name,
        parentId: category.parentId ?? "",
        description: category.description ?? "",
        sortOrder: category.sortOrder,
        image: imageToFormValue(category.image),
        isActive: category.isActive,
      });
    }
  }, [mode, category, categoryId, isMain, editMainForm, editSubForm]);

  const createMainImage = useWatch({ control: createMainForm.control, name: "image" });
  const createSubImage = useWatch({ control: createSubForm.control, name: "image" });
  const editMainImage = useWatch({ control: editMainForm.control, name: "image" });
  const editSubImage = useWatch({ control: editSubForm.control, name: "image" });

  const editImage = isMain ? editMainImage : editSubImage;

  const persistedImageKey =
    serverImageKey && !hiddenServerImageKeys.has(serverImageKey) ? serverImageKey : null;
  const imageClearedOnServer =
    serverImageKey != null && hiddenServerImageKeys.has(serverImageKey) && !editImage;

  const hideServerImageKey = (key: string) => {
    setHiddenServerImageKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const createMutation = useMutation({
    mutationFn: async (values: CreateMainCategoryFormValues | CreateSubCategoryFormValues) => {
      const image = storedMediaToCategoryImage(values.image ?? null, values.name);
      return categoriesService.create({
        name: values.name,
        description: values.description || undefined,
        parentId: isMain ? null : (values as CreateSubCategoryFormValues).parentId,
        sortOrder: values.sortOrder,
        ...(image ? { image } : {}),
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      toastSuccess(isMain ? "Category created." : "Subcategory created.");
      if (isMain) {
        createMainForm.reset(CREATE_MAIN_DEFAULTS);
      } else {
        createSubForm.reset(CREATE_SUB_DEFAULTS);
      }
      setHiddenServerImageKeys(new Set());
      goTo(listHref(catalog));
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (values: EditMainCategoryFormValues | EditSubCategoryFormValues) => {
      if (!category) throw new Error("Category not loaded.");
      const imageDirty = isMain
        ? editMainForm.getFieldState("image").isDirty
        : editSubForm.getFieldState("image").isDirty;
      const payload: Parameters<typeof categoriesService.update>[1] = {
        name: values.name,
        description: values.description || undefined,
        sortOrder: values.sortOrder,
      };
      if (!isMain) {
        payload.parentId = (values as EditSubCategoryFormValues).parentId;
      }
      if (imageDirty && values.image?.key) {
        payload.image = storedMediaToCategoryImage(values.image, values.name);
      } else if (imageClearedOnServer) {
        payload.image = null;
      }

      const updated = await categoriesService.update(category._id, payload);
      if (values.isActive !== category.isActive) {
        await categoriesService.setStatus(category._id, values.isActive);
      }
      return updated;
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["categories"] });
      if (categoryId) {
        void queryClient.invalidateQueries({ queryKey: ["categories", categoryId] });
      }
      toastSuccess(isMain ? "Category updated." : "Subcategory updated.");
      if (categoryId) {
        goTo(viewHref(catalog, categoryId));
      }
    },
  });

  const loadError =
    categoryQuery.error instanceof ApiError
      ? categoryQuery.error.message
      : categoryQuery.isError
        ? "Unable to load category."
        : null;

  const cancelHref =
    mode === "create"
      ? listHref(catalog)
      : categoryId
        ? viewHref(catalog, categoryId)
        : listHref(catalog);

  const headerActions =
    isView && categoryId ? (
      <AdminRecordEditLinkAction
        href={editHref(catalog, categoryId)}
        label={isMain ? "Edit category" : "Edit subcategory"}
      />
    ) : null;

  return (
    <AdminRecordPage
      title={recordTitle(catalog, mode)}
      backHref={listHref(catalog)}
      actions={headerActions}
    >
      {!isCreate && categoryQuery.isLoading && <Skeleton className="admin-record-skeleton" />}
      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && category && (
        <AdminRecordPanel>
          <AdminRecordViewSection
            className="admin-record-view-section--media"
            title={isMain ? "Category image" : "Subcategory image"}
            aria-label={isMain ? "Category image" : "Subcategory image"}
          >
            <CategoryViewImage image={category.image} name={category.name} />
          </AdminRecordViewSection>
          <AdminRecordViewSectionHeader title={isMain ? "Category details" : "Subcategory details"} />
          <AdminRecordFieldGrid className="admin-record-field-grid--view">
            <AdminRecordField label="Name" value={category.name} />
            <AdminRecordField label="Code" value={category.code} />
            {!isMain && (
              <AdminRecordField label="Parent category" value={category.parent?.name ?? "—"} />
            )}
            <AdminRecordField label="Slug" value={category.slug} />
            <AdminRecordField label="Description" value={category.description?.trim() || "—"} />
            <AdminRecordField label="Sort order" value={String(category.sortOrder)} />
            {isMain && (
              <AdminRecordField
                label="Subcategories"
                value={String(category.subcategoryCount ?? 0)}
              />
            )}
            <AdminRecordField
              label="Status"
              value={
                <Badge variant={category.isActive ? "success" : "danger"}>
                  {category.isActive ? "Active" : "Inactive"}
                </Badge>
              }
            />
          </AdminRecordFieldGrid>
        </AdminRecordPanel>
      )}

      {mode === "create" && isMain && (
        <AdminRecordPanel>
          <form
            id="create-main-category-form"
            className="admin-record-form"
            noValidate
            onSubmit={createMainForm.handleSubmit((values) => createMutation.mutate(values))}
          >
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Category name"
                error={createMainForm.formState.errors.name?.message}
                required
              >
                <Input
                  {...createMainForm.register("name")}
                  maxLength={200}
                  hasError={!!createMainForm.formState.errors.name}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Description"
                error={createMainForm.formState.errors.description?.message}
              >
                <Textarea
                  rows={4}
                  {...createMainForm.register("description")}
                  maxLength={2000}
                  hasError={!!createMainForm.formState.errors.description}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Category image"
                error={createMainForm.formState.errors.image?.message as string | undefined}
              >
                <AdminMediaImageUpload
                  key={`create-main-image-${pathname}`}
                  module={MEDIA_MODULES.categories}
                  value={createMainImage}
                  previewSize="large"
                  onChange={(media) => {
                    createMainForm.setValue("image", media, { shouldValidate: true, shouldDirty: true });
                  }}
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="create-main-category-form"
              submitLabel="Create category"
              isLoading={createMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}

      {mode === "create" && !isMain && (
        <AdminRecordPanel>
          <form
            id="create-sub-category-form"
            className="admin-record-form"
            noValidate
            onSubmit={createSubForm.handleSubmit((values) => createMutation.mutate(values))}
          >
            <AdminRecordFormGrid>
              <FormField
                className="admin-record-form-span-full"
                label="Subcategory name"
                error={createSubForm.formState.errors.name?.message}
                required
              >
                <Input
                  {...createSubForm.register("name")}
                  maxLength={200}
                  hasError={!!createSubForm.formState.errors.name}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Parent category"
                error={createSubForm.formState.errors.parentId?.message}
                required
              >
                <ParentCategorySelect
                  {...createSubForm.register("parentId")}
                  options={parentOptions}
                  isLoading={mainParentsQuery.isLoading}
                  hasError={!!createSubForm.formState.errors.parentId}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Description"
                error={createSubForm.formState.errors.description?.message}
              >
                <Textarea
                  rows={4}
                  {...createSubForm.register("description")}
                  maxLength={2000}
                  hasError={!!createSubForm.formState.errors.description}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Subcategory image"
                error={createSubForm.formState.errors.image?.message as string | undefined}
              >
                <AdminMediaImageUpload
                  key={`create-sub-image-${pathname}`}
                  module={MEDIA_MODULES.categories}
                  value={createSubImage}
                  previewSize="large"
                  onChange={(media) => {
                    createSubForm.setValue("image", media, { shouldValidate: true, shouldDirty: true });
                  }}
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="create-sub-category-form"
              submitLabel="Create subcategory"
              isLoading={createMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}

      {mode === "edit" && category && isMain && (
        <AdminRecordPanel>
          <form
            id="edit-main-category-form"
            className="admin-record-form"
            noValidate
            onSubmit={editMainForm.handleSubmit((values) => updateMutation.mutate(values))}
          >
            <AdminRecordFormGrid>
              <FormField label="Category name" error={editMainForm.formState.errors.name?.message} required>
                <Input {...editMainForm.register("name")} maxLength={200} />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Description"
                error={editMainForm.formState.errors.description?.message}
              >
                <Textarea
                  rows={4}
                  {...editMainForm.register("description")}
                  maxLength={2000}
                  hasError={!!editMainForm.formState.errors.description}
                />
              </FormField>
              <FormField label="Sort order" error={editMainForm.formState.errors.sortOrder?.message}>
                <div className="admin-sort-order-field">
                  <Input
                    type="number"
                    min={1}
                    max={9999}
                    {...editMainForm.register("sortOrder", { valueAsNumber: true })}
                  />
                  <CategorySortOrderStepper
                    value={editMainForm.watch("sortOrder")}
                    onChange={(next) =>
                      editMainForm.setValue("sortOrder", next, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  />
                </div>
              </FormField>
              <FormField label="Status" error={editMainForm.formState.errors.isActive?.message}>
                <AdminActiveStatusSwitch
                  checked={editMainForm.watch("isActive")}
                  onCheckedChange={(checked) =>
                    editMainForm.setValue("isActive", checked, { shouldDirty: true })
                  }
                />
              </FormField>
              <FormField className="admin-record-form-span-full" label="Category image">
                <AdminMediaImageUpload
                  module={MEDIA_MODULES.categories}
                  value={editMainImage}
                  previewSize="large"
                  persistedObjectKey={persistedImageKey}
                  onChange={(media, meta) => {
                    editMainForm.setValue("image", media, { shouldValidate: true, shouldDirty: true });
                    if (meta?.clearedPersisted && serverImageKey) {
                      hideServerImageKey(serverImageKey);
                    }
                  }}
                  existingPreviewUrl={persistedImageKey ? category.image?.url : null}
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="edit-main-category-form"
              isLoading={updateMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}

      {mode === "edit" && category && !isMain && (
        <AdminRecordPanel>
          <form
            id="edit-sub-category-form"
            className="admin-record-form"
            noValidate
            onSubmit={editSubForm.handleSubmit((values) => updateMutation.mutate(values))}
          >
            <AdminRecordFormGrid>
              <FormField label="Subcategory name" error={editSubForm.formState.errors.name?.message} required>
                <Input {...editSubForm.register("name")} maxLength={200} />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Parent category"
                error={editSubForm.formState.errors.parentId?.message}
                required
              >
                <ParentCategorySelect
                  {...editSubForm.register("parentId")}
                  options={parentOptions}
                  currentParent={category.parent}
                  isLoading={mainParentsQuery.isLoading}
                  hasError={!!editSubForm.formState.errors.parentId}
                />
              </FormField>
              <FormField
                className="admin-record-form-span-full"
                label="Description"
                error={editSubForm.formState.errors.description?.message}
              >
                <Textarea
                  rows={4}
                  {...editSubForm.register("description")}
                  maxLength={2000}
                  hasError={!!editSubForm.formState.errors.description}
                />
              </FormField>
              <FormField label="Sort order" error={editSubForm.formState.errors.sortOrder?.message}>
                <div className="admin-sort-order-field">
                  <Input
                    type="number"
                    min={1}
                    max={9999}
                    {...editSubForm.register("sortOrder", { valueAsNumber: true })}
                  />
                  <CategorySortOrderStepper
                    value={editSubForm.watch("sortOrder")}
                    onChange={(next) =>
                      editSubForm.setValue("sortOrder", next, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  />
                </div>
              </FormField>
              <FormField label="Status" error={editSubForm.formState.errors.isActive?.message}>
                <AdminActiveStatusSwitch
                  checked={editSubForm.watch("isActive")}
                  onCheckedChange={(checked) =>
                    editSubForm.setValue("isActive", checked, { shouldDirty: true })
                  }
                />
              </FormField>
              <FormField className="admin-record-form-span-full" label="Subcategory image">
                <AdminMediaImageUpload
                  module={MEDIA_MODULES.categories}
                  value={editSubImage}
                  previewSize="large"
                  persistedObjectKey={persistedImageKey}
                  onChange={(media, meta) => {
                    editSubForm.setValue("image", media, { shouldValidate: true, shouldDirty: true });
                    if (meta?.clearedPersisted && serverImageKey) {
                      hideServerImageKey(serverImageKey);
                    }
                  }}
                  existingPreviewUrl={persistedImageKey ? category.image?.url : null}
                  showExternalError={false}
                  label=""
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormActions
              cancelHref={cancelHref}
              formId="edit-sub-category-form"
              isLoading={updateMutation.isPending}
            />
          </form>
        </AdminRecordPanel>
      )}
    </AdminRecordPage>
  );
}