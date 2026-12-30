"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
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
import { AdminMediaImageUpload } from "@/components/shared/admin-media-image-upload";
import { AdminSelect } from "@/components/shared/admin-select";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { PackagingIsStandardSwitch } from "@/features/admin/sales/product-packaging/components/packaging-is-standard-switch";
import { PackagingShowOnClientSwitch } from "@/features/admin/sales/product-packaging/components/packaging-show-on-client-switch";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRoutes } from "@/config/admin-routes.config";
import {
  PACKAGING_TYPE_OPTIONS,
  PACKAGING_TYPE_VALUES,
  PACKAGING_UNIT_OPTIONS,
  PACKAGING_UI,
  PACKAGING_UNIT_VALUES,
  type PackagingTypeValue,
  type PackagingUnitValue,
} from "@/lib/constants/product-packaging.constants";
import { MEDIA_MAX_MB, MEDIA_MODULES } from "@/lib/constants/media.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import type { AdminRecordMode } from "@/types/admin-record.types";
import type { StoredMediaObject } from "@/types/media.types";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { PackagingViewContent } from "@/features/admin/sales/product-packaging/components/packaging-view-content";
import {
  productPackagingCreateFormSchema,
  productPackagingEditFormSchema,
  type ProductPackagingCreateFormValues,
  type ProductPackagingEditFormValues,
} from "@/features/admin/sales/product-packaging/schemas/product-packaging.schema";
import { productPackagingService } from "@/features/admin/sales/product-packaging/services/product-packaging.service";
import {
  resolvePackagingIsStandard,
  resolvePackagingShowOnClient,
  storedMediaToPackagingImage,
} from "@/features/admin/sales/product-packaging/utils/product-packaging.mapper";
import type { ProductPackaging } from "@/features/admin/sales/product-packaging/types/product-packaging.types";
import { useSuggestedSortOrder } from "@/hooks/use-suggested-sort-order";
import { coerceSortOrderAtLeast } from "@/lib/utils/admin-sort-order.utils";

const FORM_ID = "product-packaging-form";

function normalizePackagingTypeValue(value: string | undefined): PackagingTypeValue {
  const trimmed = value?.trim() ?? "";
  return (PACKAGING_TYPE_VALUES as readonly string[]).includes(trimmed)
    ? (trimmed as PackagingTypeValue)
    : "Other";
}

function normalizePackagingUnitValue(value: string | undefined): PackagingUnitValue {
  const trimmed = value?.trim() ?? "";
  return (PACKAGING_UNIT_VALUES as readonly string[]).includes(trimmed)
    ? (trimmed as PackagingUnitValue)
    : "kg";
}

function listHref() {
  return adminRoutes.salesProductPackaging;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add Product Packaging";
  if (mode === "edit") return "Edit Product Packaging";
  return "Product packaging";
}

function imageToFormValue(
  image: { key: string; url: string; alt?: string } | null | undefined
): StoredMediaObject | null {
  if (!image?.key || !image.url) return null;
  return { key: image.key, url: image.url };
}

const CREATE_DEFAULTS: ProductPackagingCreateFormValues = {
  packagingOption: "",
  packagingType: "",
  quantity: 1,
  unit: "",
  sortOrder: 1,
  status: "active",
  showOnClient: false,
  isStandard: false,
  image: null,
};

interface PackagingRecordPanelProps {
  mode: AdminRecordMode;
  packagingId?: string;
}

export function PackagingRecordPanel({ mode, packagingId }: PackagingRecordPanelProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const getPackagingSortOrder = useCallback(
    (row: ProductPackaging) => row.sortOrder,
    []
  );

  const { suggestedSortOrder, isReady: isSortOrderReady } = useSuggestedSortOrder({
    enabled: isCreate,
    listCacheKeyPrefix: ["product-packaging"],
    getSortOrder: getPackagingSortOrder,
    remoteHighestRow: () =>
      productPackagingService.list({
        page: 1,
        perPage: 1,
        sort: "sortOrder",
        order: "desc",
      }),
    remoteQueryKey: ["product-packaging", "sort-order-highest"],
  });

  const packagingQuery = useQuery({
    queryKey: ["product-packaging", packagingId],
    queryFn: () => productPackagingService.getById(packagingId!),
    enabled: !isCreate && Boolean(packagingId),
  });

  const packaging = packagingQuery.data?.data;
  const serverImageKey = packaging?.image?.key ?? null;
  const [hiddenServerImageKeys, setHiddenServerImageKeys] = useState<ReadonlySet<string>>(
    () => new Set()
  );

  const createForm = useForm<ProductPackagingCreateFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(productPackagingCreateFormSchema),
    defaultValues: CREATE_DEFAULTS,
  });

  const editForm = useForm<ProductPackagingEditFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(productPackagingEditFormSchema),
    defaultValues: {
      ...CREATE_DEFAULTS,
      image: null,
    },
  });

  const createImage = useWatch({ control: createForm.control, name: "image" });
  const editImage = useWatch({ control: editForm.control, name: "image" });

  useEffect(() => {
    if (!isCreate) return;
    createForm.reset(CREATE_DEFAULTS);
    setHiddenServerImageKeys(new Set());
  }, [isCreate, createForm]);

  useEffect(() => {
    if (!isCreate || !isSortOrderReady || suggestedSortOrder === undefined) return;
    createForm.setValue("sortOrder", suggestedSortOrder, { shouldValidate: true });
  }, [isCreate, isSortOrderReady, suggestedSortOrder, createForm]);

  useEffect(() => {
    if (isCreate || !packaging) return;
    const packagingType = normalizePackagingTypeValue(packaging.packagingType);
    const unit = normalizePackagingUnitValue(packaging.unit);

    editForm.reset({
      packagingOption: packaging.packagingOption,
      packagingType,
      quantity: packaging.quantity,
      unit,
      sortOrder: coerceSortOrderAtLeast(packaging.sortOrder),
      status: packaging.status,
      showOnClient: resolvePackagingShowOnClient(packaging),
      isStandard: resolvePackagingIsStandard(packaging),
      image: imageToFormValue(packaging.image),
    });
  }, [isCreate, packaging, editForm]);

  const persistedImageKey =
    serverImageKey && !hiddenServerImageKeys.has(serverImageKey) ? serverImageKey : null;

  const hideServerImageKey = (key: string) => {
    setHiddenServerImageKeys((prev) => {
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });
  };

  const createMutation = useMutation({
    mutationFn: (values: ProductPackagingCreateFormValues) => {
      const image = storedMediaToPackagingImage(values.image);
      if (!image) throw new Error("Packaging image is required.");
      return productPackagingService.create({
        packagingOption: values.packagingOption,
        packagingType: values.packagingType,
        quantity: values.quantity,
        unit: values.unit,
        sortOrder: values.sortOrder,
        status: values.status,
        showOnClient: values.showOnClient,
        isStandard: values.isStandard,
        image,
      });
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-packaging"] });
      toastSuccess("Product packaging created.");
      goTo(listHref());
    },
    onError: (error) => showApiErrorToast(error, "Unable to create packaging."),
  });

  const updateMutation = useMutation({
    mutationFn: async (values: ProductPackagingEditFormValues) => {
      if (!packagingId) throw new Error("Missing packaging id.");
      const imageDirty = editForm.getFieldState("image").isDirty;
      const payload: Parameters<typeof productPackagingService.update>[1] = {
        packagingOption: values.packagingOption,
        packagingType: values.packagingType,
        quantity: values.quantity,
        unit: values.unit,
        sortOrder: values.sortOrder,
        status: values.status,
        showOnClient: values.showOnClient,
        isStandard: values.isStandard,
      };
      if (imageDirty && values.image?.key) {
        payload.image = storedMediaToPackagingImage(values.image);
      } else if (imageDirty && !values.image && persistedImageKey) {
        payload.image = null;
      }
      return productPackagingService.update(packagingId, payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-packaging"] });
      if (packagingId) {
        void queryClient.invalidateQueries({ queryKey: ["product-packaging", packagingId] });
      }
      toastSuccess("Product packaging updated.");
      if (packagingId) {
        goTo(adminRoutes.salesProductPackagingView(packagingId));
      }
    },
    onError: (error) => showApiErrorToast(error, "Unable to update packaging."),
  });

  const loadError =
    packagingQuery.error instanceof ApiError
      ? packagingQuery.error.message
      : packagingQuery.isError
        ? "Unable to load packaging."
        : null;

  const cancelHref = isCreate
    ? listHref()
    : packagingId
      ? adminRoutes.salesProductPackagingView(packagingId)
      : listHref();

  const headerActions =
    isView && packagingId ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.salesProductPackagingEdit(packagingId)}
        label="Edit packaging"
      />
    ) : undefined;

  if (!isCreate && packagingQuery.isLoading) {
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

  if (isView && packaging) {
    return (
      <AdminRecordPage
        title={packaging.packagingOption || recordTitle(mode)}
        backHref={listHref()}
        actions={headerActions}
      >
        <PackagingViewContent packaging={packaging} />
      </AdminRecordPage>
    );
  }

  const activeForm = isCreate ? createForm : editForm;
  const isSaving = createMutation.isPending || updateMutation.isPending;

  const onSubmit = isCreate
    ? createForm.handleSubmit((values) => createMutation.mutate(values))
    : editForm.handleSubmit((values) => updateMutation.mutate(values));

  const currentImage = isCreate ? createImage : editImage;

  const imageUploadKey = `packaging-image-${pathname}-${packagingId ?? "new"}-${mode}`;

  return (
    <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
      <AdminRecordPanel>
        <form id={FORM_ID} onSubmit={onSubmit} className="admin-record-form" noValidate>
          <div className="admin-product-record-form-sections">
            <ProductFormSection title="Packaging information">
              <AdminRecordFormGrid>
                <FormField
                  className="admin-record-form-span-full"
                  label="Packaging option"
                  error={activeForm.formState.errors.packagingOption?.message}
                  required
                >
                  <Input
                    {...activeForm.register("packagingOption")}
                    placeholder="e.g. 1 KG, 5 KG, 1,000 Pieces"
                    disabled={isSaving}
                    hasError={!!activeForm.formState.errors.packagingOption}
                  />
                </FormField>
                <div className="admin-record-form-row-thirds">
                  <FormField
                    label="Packaging type"
                    error={activeForm.formState.errors.packagingType?.message}
                    required
                  >
                    <AdminSelect
                      {...(isCreate
                        ? createForm.register("packagingType")
                        : editForm.register("packagingType"))}
                      options={PACKAGING_TYPE_OPTIONS}
                      placeholder={isCreate ? "Select packaging type" : undefined}
                      hasError={!!activeForm.formState.errors.packagingType}
                      disabled={isSaving}
                    />
                  </FormField>
                  <FormField
                    label="Quantity"
                    error={activeForm.formState.errors.quantity?.message}
                    required
                  >
                    <Input
                      type="number"
                      step="any"
                      min={0}
                      {...activeForm.register("quantity", { valueAsNumber: true })}
                      disabled={isSaving}
                      hasError={!!activeForm.formState.errors.quantity}
                    />
                  </FormField>
                  <FormField
                    label="Unit"
                    error={activeForm.formState.errors.unit?.message}
                    required
                  >
                    <AdminSelect
                      {...(isCreate ? createForm.register("unit") : editForm.register("unit"))}
                      options={PACKAGING_UNIT_OPTIONS}
                      placeholder={isCreate ? "Select unit" : undefined}
                      hasError={!!activeForm.formState.errors.unit}
                      disabled={isSaving}
                    />
                  </FormField>
                </div>
                <div className="admin-record-form-span-full admin-record-form-row-quarters">
                  <FormField
                    label="Sort order"
                    error={activeForm.formState.errors.sortOrder?.message}
                  >
                    <Input
                      type="number"
                      step={1}
                      min={1}
                      max={9999}
                      {...activeForm.register("sortOrder", { valueAsNumber: true })}
                      disabled={isSaving}
                    />
                  </FormField>
                  <FormField className="admin-record-form-toggle-field" label="Status">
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
                  <FormField
                    className="admin-record-form-toggle-field"
                    label={PACKAGING_UI.isStandardFieldLabel}
                  >
                    <Controller
                      control={activeForm.control}
                      name="isStandard"
                      render={({ field }) => (
                        <PackagingIsStandardSwitch
                          checked={field.value === true}
                          onCheckedChange={field.onChange}
                          disabled={isSaving}
                        />
                      )}
                    />
                  </FormField>
                  <FormField
                    className="admin-record-form-toggle-field"
                    label={PACKAGING_UI.showOnClientFieldLabel}
                  >
                    <Controller
                      control={activeForm.control}
                      name="showOnClient"
                      render={({ field }) => (
                        <PackagingShowOnClientSwitch
                          checked={field.value === true}
                          onCheckedChange={field.onChange}
                          disabled={isSaving}
                        />
                      )}
                    />
                  </FormField>
                </div>
              </AdminRecordFormGrid>
            </ProductFormSection>

            <ProductFormSection title="Packaging image">
              <FormField
                className="admin-record-form-span-full"
                label="Packaging image"
                error={activeForm.formState.errors.image?.message}
                required
              >
                <AdminMediaImageUpload
                  key={imageUploadKey}
                  module={MEDIA_MODULES.productPackaging}
                  maxSizeMb={MEDIA_MAX_MB}
                  value={currentImage}
                  previewSize="large"
                  persistedObjectKey={persistedImageKey}
                  existingPreviewUrl={persistedImageKey ? packaging?.image?.url : null}
                  disabled={isSaving}
                  showExternalError={false}
                  label=""
                  onChange={(media, meta) => {
                    activeForm.setValue("image", media, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                    if (meta?.clearedPersisted && serverImageKey) {
                      hideServerImageKey(serverImageKey);
                    }
                  }}
                />
              </FormField>
            </ProductFormSection>
          </div>

          <AdminRecordFormActions
            cancelHref={cancelHref}
            submitLabel="Save Packaging"
            formId={FORM_ID}
            isLoading={isSaving}
          />
        </form>
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}