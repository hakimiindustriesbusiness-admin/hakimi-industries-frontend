"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FormProvider, useForm, useWatch, type Resolver } from "react-hook-form";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { AdminRecordPage, AdminRecordPanel } from "@/components/shared/admin-record-page";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRoutes } from "@/config/admin-routes.config";
import { WebsiteMediaViewContent } from "@/features/admin/media-management/website-media/components/website-media-view-content";
import { WebsiteMediaDeviceEditor } from "@/features/admin/media-management/website-media/components/website-media-device-editor";
import { WebsiteMediaDisplayModeTabSelector } from "@/features/admin/media-management/website-media/components/website-media-display-mode-tab-selector";
import { WebsiteMediaFormPreviewModal } from "@/features/admin/media-management/website-media/components/website-media-form-preview";
import { WebsiteMediaPreviewModal } from "@/features/admin/media-management/website-media/components/website-media-preview-modal";
import { normalizeWebsiteMediaPreviewPanel } from "@/features/admin/media-management/website-media/utils/website-media.preview-panel";
import { Button } from "@/components/ui/button";
import { HiOutlineEye } from "react-icons/hi2";
import {
  createWebsiteMediaFormDefaults,
  websiteMediaFormSchema,
  type WebsiteMediaFormValues,
} from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { websiteMediaService } from "@/features/admin/media-management/website-media/services/website-media.service";
import {
  detailToFormValues,
  formValuesToCreatePayload,
  formValuesToUpdatePayload,
} from "@/features/admin/media-management/website-media/utils/website-media.mapper";
import { slugifyPageName } from "@/features/admin/media-management/website-media/utils/website-media.defaults";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ApiError } from "@/lib/api/api-error";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { WEBSITE_MEDIA_MODULE_ID, WEBSITE_MEDIA_QUERY_KEY } from "@/lib/constants/website-media.constants";
import { showApiErrorToast, toastError, toastSuccess } from "@/lib/feedback/toast";
import type { FieldErrors } from "react-hook-form";
import type { AdminRecordMode } from "@/types/admin-record.types";

const FORM_ID = "website-media-form";

function firstFormErrorMessage(errors: FieldErrors): string | undefined {
  for (const value of Object.values(errors)) {
    if (!value) continue;
    if (typeof value === "object" && "message" in value && typeof value.message === "string") {
      return value.message;
    }
    if (typeof value === "object") {
      const nested = firstFormErrorMessage(value as FieldErrors);
      if (nested) return nested;
    }
  }
  return undefined;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add website media";
  if (mode === "edit") return "Edit website media";
  return "View website media";
}

interface WebsiteMediaRecordPanelProps {
  mode: AdminRecordMode;
  websiteMediaId?: string;
}

export function WebsiteMediaRecordPanel({ mode, websiteMediaId }: WebsiteMediaRecordPanelProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const { canEdit } = useAdminModuleAccess(WEBSITE_MEDIA_MODULE_ID);
  const isCreate = mode === "create";
  const isView = mode === "view";

  const [slugTouched, setSlugTouched] = useState(false);
  const [deviceTab, setDeviceTab] = useState<"desktop" | "mobile">("desktop");
  const [previewOpen, setPreviewOpen] = useState(false);

  const detailQuery = useQuery({
    queryKey: [WEBSITE_MEDIA_QUERY_KEY, websiteMediaId],
    queryFn: () => websiteMediaService.getById(websiteMediaId!),
    enabled: !isCreate && Boolean(websiteMediaId),
  });

  const detail = detailQuery.data?.data;

  const detailFormValues = useMemo(
    () => (detail ? detailToFormValues(detail) : null),
    [detail]
  );

  const form = useForm<WebsiteMediaFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(websiteMediaFormSchema) as Resolver<WebsiteMediaFormValues>,
    defaultValues: createWebsiteMediaFormDefaults(),
  });

  useEffect(() => {
    if (!isCreate) return;
    form.reset(createWebsiteMediaFormDefaults());
    setSlugTouched(false);
    setDeviceTab("desktop");
  }, [isCreate, pathname, form]);

  useEffect(() => {
    if (isCreate || mode !== "edit" || !detail) return;
    form.reset(detailToFormValues(detail));
    setSlugTouched(true);
    setDeviceTab("desktop");
  }, [isCreate, mode, detail, form]);

  const pageName = useWatch({ control: form.control, name: "pageName" });
  const pageSlug = useWatch({ control: form.control, name: "pageSlug" });
  const displayMode = useWatch({ control: form.control, name: "deviceSettings.displayMode" });
  const debouncedSlug = useDebouncedValue(pageSlug, 400);

  const slugCheckQuery = useQuery({
    queryKey: [WEBSITE_MEDIA_QUERY_KEY, "slug-check", debouncedSlug, websiteMediaId],
    queryFn: () => websiteMediaService.checkSlug(debouncedSlug, websiteMediaId),
    enabled: !isView && debouncedSlug.length > 0,
  });

  useEffect(() => {
    if (isView || slugTouched || !pageName?.trim()) return;
    const suggested = slugifyPageName(pageName);
    if (suggested) {
      form.setValue("pageSlug", suggested, { shouldValidate: true });
    }
  }, [pageName, slugTouched, isView, form]);

  useEffect(() => {
    if (displayMode === "separate") {
      const mobile = form.getValues("mobile");
      if (!mobile?.slides?.length) {
        const desktop = form.getValues("desktop");
        form.setValue("mobile", structuredClone(desktop), { shouldDirty: false });
      }
    } else {
      form.setValue("mobile", undefined, { shouldDirty: false });
    }
  }, [displayMode, form]);

  const createMutation = useMutation({
    mutationFn: (values: WebsiteMediaFormValues) =>
      websiteMediaService.create(formValuesToCreatePayload(values)),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [WEBSITE_MEDIA_QUERY_KEY] });
      toastSuccess("Website media created.");
      goTo(adminRoutes.websiteMedia);
    },
    onError: (error) => showApiErrorToast(error, "Unable to create website media."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: WebsiteMediaFormValues) => {
      if (!websiteMediaId) throw new Error("Missing id.");
      return websiteMediaService.update(websiteMediaId, formValuesToUpdatePayload(values));
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [WEBSITE_MEDIA_QUERY_KEY] });
      if (websiteMediaId) {
        void queryClient.invalidateQueries({ queryKey: [WEBSITE_MEDIA_QUERY_KEY, websiteMediaId] });
      }
      toastSuccess("Website media updated.");
      if (websiteMediaId) goTo(adminRoutes.websiteMediaView(websiteMediaId));
    },
    onError: (error) => showApiErrorToast(error, "Unable to update website media."),
  });

  const onSubmit = (values: WebsiteMediaFormValues) => {
    if (slugCheckQuery.data && !slugCheckQuery.data.available) {
      form.setError("pageSlug", { message: "This slug is already in use." });
      return;
    }
    if (isCreate) createMutation.mutate(values);
    else updateMutation.mutate(values);
  };

  const loadError =
    detailQuery.error instanceof ApiError
      ? detailQuery.error.message
      : detailQuery.isError
        ? "Unable to load website media."
        : null;

  const cancelHref =
    mode === "create"
      ? adminRoutes.websiteMedia
      : websiteMediaId
        ? adminRoutes.websiteMediaView(websiteMediaId)
        : adminRoutes.websiteMedia;

  const headerActions =
    isView && websiteMediaId && canEdit ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.websiteMediaEdit(websiteMediaId)}
        label="Edit website media"
      />
    ) : null;

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      backHref={adminRoutes.websiteMedia}
      actions={headerActions}
    >
      {!isCreate && detailQuery.isLoading && <Skeleton className="admin-record-skeleton" />}
      {!isCreate && loadError && <ErrorState message={loadError} />}

      {isView && detail ? (
        <>
          <WebsiteMediaViewContent detail={detail} onOpenPreview={() => setPreviewOpen(true)} />
          <WebsiteMediaPreviewModal
            open={previewOpen}
            onOpenChange={setPreviewOpen}
            displayMode={detail.deviceSettings.displayMode}
            desktopPanel={normalizeWebsiteMediaPreviewPanel(detailFormValues!.desktop)}
            mobilePanel={
              detailFormValues!.mobile
                ? normalizeWebsiteMediaPreviewPanel(detailFormValues!.mobile)
                : null
            }
          />
        </>
      ) : null}

      {!isView && (isCreate || detail) ? (
        <AdminRecordPanel className="admin-website-media-record-page">
          <FormProvider {...form}>
            <form
              id={FORM_ID}
              className="admin-record-form admin-website-media-record-form"
              noValidate
              onSubmit={form.handleSubmit(onSubmit, (errors) => {
                const message =
                  firstFormErrorMessage(errors) ??
                  "Please fix the highlighted fields before saving.";
                toastError(message);
              })}
            >
              <ProductFormSection title="Page information">
                <div className="admin-record-form-grid admin-website-media-page-info-grid">
                  <FormField
                    label="Page name"
                    required
                    error={form.formState.errors.pageName?.message}
                  >
                    <Input
                      {...form.register("pageName")}
                      maxLength={200}
                      placeholder="e.g. Homepage"
                      hasError={!!form.formState.errors.pageName}
                    />
                  </FormField>
                  <FormField
                    label="Page slug"
                    required
                    error={
                      form.formState.errors.pageSlug?.message ??
                      (slugCheckQuery.data && !slugCheckQuery.data.available
                        ? "This slug is already in use."
                        : undefined)
                    }
                  >
                    <Input
                      {...form.register("pageSlug", {
                        onChange: () => setSlugTouched(true),
                      })}
                      maxLength={120}
                      placeholder="e.g. home"
                      hasError={
                        !!form.formState.errors.pageSlug ||
                        (slugCheckQuery.data != null && !slugCheckQuery.data.available)
                      }
                    />
                  </FormField>
                  <div className="admin-website-media-page-info-grid__status">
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
                  </div>
                </div>
              </ProductFormSection>

              <ProductFormSection title="Page media">
                <div className="admin-website-media-layout-section">
                  <div className="admin-website-media-field admin-website-media-field--compact">
                    <span className="admin-website-media-layout-field-label">Device layout</span>
                    <WebsiteMediaDisplayModeTabSelector
                      value={displayMode}
                      onChange={(modeValue) =>
                        form.setValue("deviceSettings.displayMode", modeValue, {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                    />
                  </div>

                  {deviceTab === "desktop" || displayMode === "both" ? (
                    <WebsiteMediaDeviceEditor
                      panelPath="desktop"
                      separateScreens={displayMode === "separate"}
                      screenTab={deviceTab}
                      onScreenTabChange={setDeviceTab}
                    />
                  ) : (
                    <WebsiteMediaDeviceEditor
                      panelPath="mobile"
                      separateScreens
                      screenTab={deviceTab}
                      onScreenTabChange={setDeviceTab}
                    />
                  )}
                </div>
              </ProductFormSection>

              <div className="admin-website-media-form-footer">
                <Button type="button" variant="outline" onClick={() => setPreviewOpen(true)}>
                  <HiOutlineEye className="h-4 w-4" aria-hidden />
                  Preview layout
                </Button>
                <AdminRecordFormActions
                  cancelHref={cancelHref}
                  formId={FORM_ID}
                  submitLabel={isCreate ? "Create website media" : "Save changes"}
                  isLoading={createMutation.isPending || updateMutation.isPending}
                />
              </div>
              <WebsiteMediaFormPreviewModal open={previewOpen} onOpenChange={setPreviewOpen} />
            </form>
          </FormProvider>
        </AdminRecordPanel>
      ) : null}
    </AdminRecordPage>
  );
}