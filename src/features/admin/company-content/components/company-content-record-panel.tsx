"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { HiOutlinePlus } from "react-icons/hi2";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Controller,
  FormProvider,
  useFieldArray,
  useForm,
  useFormContext,
  type Resolver,
} from "react-hook-form";
import { AdminActiveStatusSwitch } from "@/components/shared/admin-active-status-switch";
import {
  AdminRecordEditLinkAction,
  AdminRecordFormActions,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import {
  AdminRecordFormGrid,
  AdminRecordPage,
  AdminRecordPanel,
} from "@/components/shared/admin-record-page";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { adminRoutes } from "@/config/admin-routes.config";
import {
  CompanyContentEntriesEditor,
  type CompanyContentEntriesDraftUi,
  type CompanyContentEntriesEditorRef,
} from "@/features/admin/company-content/components/company-content-entries-editor";
import { Button } from "@/components/ui/button";
import { CompanyContentViewContent } from "@/features/admin/company-content/components/company-content-view-content";
import {
  createPrivacyFormDefaults,
  createTermsFormDefaults,
  mapPrivacyFormToCreatePayload,
  mapPrivacyFormToUpdatePayload,
  mapApiPoliciesToForm,
  mapApiTermsToForm,
  mapTermsFormToCreatePayload,
  mapTermsFormToUpdatePayload,
  privacyPolicyFormSchema,
  termsTemplateFormSchema,
  type PrivacyPolicyFormValues,
  type TermsTemplateFormValues,
} from "@/features/admin/company-content/schemas/company-content.schema";
import { companyContentsService } from "@/features/admin/company-content/services/company-contents.service";
import type {
  CompanyContent,
  CompanyContentVariant,
} from "@/features/admin/company-content/types/company-content.types";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ApiError } from "@/lib/api/api-error";
import {
  COMPANY_CONTENTS_MODULE_ID,
  COMPANY_CONTENTS_QUERY_KEY,
  type CompanyContentType,
} from "@/lib/constants/company-contents.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { showApiErrorToast, toastError, toastSuccess } from "@/lib/feedback/toast";
import { cn } from "@/lib/utils/cn";
import type { AdminRecordMode } from "@/types/admin-record.types";

const FORM_ID = "company-content-form";

interface VariantConfig {
  contentType: CompanyContentType;
  createTitle: string;
  editTitle: string;
  viewTitle: string;
  editLabel: string;
  createLabel: string;
  loadError: string;
  listHref: string;
  viewHref: (contentId: string) => string;
  editHref: (contentId: string) => string;
}

const VARIANTS: Record<CompanyContentVariant, VariantConfig> = {
  terms: {
    contentType: "terms_conditions",
    createTitle: "Add terms",
    editTitle: "Edit terms",
    viewTitle: "Terms",
    editLabel: "Edit terms",
    createLabel: "Create terms",
    loadError: "Unable to load terms.",
    listHref: adminRoutes.termsAndConditions,
    viewHref: adminRoutes.termsAndConditionsView,
    editHref: adminRoutes.termsAndConditionsEdit,
  },
  privacy: {
    contentType: "privacy_policy",
    createTitle: "Add privacy policy",
    editTitle: "Edit privacy policy",
    viewTitle: "Privacy policy",
    editLabel: "Edit policy",
    createLabel: "Create policy",
    loadError: "Unable to load privacy policy.",
    listHref: adminRoutes.privacyPolicy,
    viewHref: adminRoutes.privacyPolicyView,
    editHref: adminRoutes.privacyPolicyEdit,
  },
};

type BaseFormValues = Pick<TermsTemplateFormValues, "title" | "description" | "status">;

function toTermsFormValues(content?: CompanyContent): TermsTemplateFormValues {
  if (!content) return createTermsFormDefaults();
  return createTermsFormDefaults({
    title: content.title,
    description: content.description ?? "",
    isDefault: content.isDefault,
    status: content.status,
    terms: mapApiTermsToForm(content.terms),
  });
}

function toPrivacyFormValues(content?: CompanyContent): PrivacyPolicyFormValues {
  if (!content) return createPrivacyFormDefaults();
  return createPrivacyFormDefaults({
    title: content.title,
    description: content.description ?? "",
    isDefault: content.isDefault,
    status: content.status,
    policies: mapApiPoliciesToForm(content.policies),
  });
}

/** Title, description, sort order and status — shared by both variants (reads the form context). */
function CompanyContentBaseFields({
  contentType,
  isCreate,
  isSaving,
  beforeDescription,
  toggles,
}: {
  contentType: CompanyContentType;
  isCreate: boolean;
  isSaving: boolean;
  beforeDescription?: ReactNode;
  toggles?: ReactNode;
}) {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<BaseFormValues>();

  return (
    <AdminRecordFormGrid>
      <FormField
        label="Title"
        error={errors.title?.message}
        required
        className="admin-record-form-span-full"
      >
        <Input
          {...register("title")}
          disabled={isSaving}
          hasError={!!errors.title}
          autoFocus={isCreate}
        />
      </FormField>
      {beforeDescription}
      <FormField
        label="Description"
        error={errors.description?.message}
        className="admin-record-form-span-full"
      >
        <Textarea {...register("description")} rows={4} disabled={isSaving} />
      </FormField>
      <div className="admin-record-form-span-full admin-product-category-row admin-product-category-row--double">
        <FormField
          className="admin-record-form-toggle-field"
          label="Status"
          error={errors.status?.message}
        >
          <Controller
            control={control}
            name="status"
            render={({ field }) => (
              <AdminActiveStatusSwitch
                checked={field.value === "active"}
                onCheckedChange={(checked) => field.onChange(checked ? "active" : "inactive")}
                disabled={isSaving}
              />
            )}
          />
        </FormField>
        {toggles}
      </div>
    </AdminRecordFormGrid>
  );
}

interface TermsTemplateFormProps {
  content?: CompanyContent;
  cancelHref: string;
  canSetDefault: boolean;
}

function TermsTemplateForm({ content, cancelHref, canSetDefault }: TermsTemplateFormProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const config = VARIANTS.terms;
  const isCreate = !content;

  const form = useForm<TermsTemplateFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(termsTemplateFormSchema) as Resolver<TermsTemplateFormValues>,
    defaultValues: isCreate ? createTermsFormDefaults() : toTermsFormValues(content),
  });
  const { fields, append, update, remove } = useFieldArray({
    control: form.control,
    name: "terms",
  });
  const [termsDraftUi, setTermsDraftUi] = useState<CompanyContentEntriesDraftUi>({
    composerOpen: false,
  });

  useEffect(() => {
    if (isCreate) {
      form.reset(createTermsFormDefaults());
      setTermsDraftUi({ composerOpen: false });
      return;
    }
    if (content) form.reset(toTermsFormValues(content));
  }, [isCreate, content, form, pathname]);

  const saveMutation = useMutation({
    mutationFn: async (values: TermsTemplateFormValues) => {
      // The default flag has its own endpoint, so it is never sent with the content itself.
      const { data: saved } = content
        ? await companyContentsService.update(content._id, mapTermsFormToUpdatePayload(values))
        : await companyContentsService.create({
            ...mapTermsFormToCreatePayload(values),
            isDefault: false,
          });

      // Content is already saved: report a default failure separately so a retry can't duplicate it.
      let defaultError: unknown = null;
      if (canSetDefault && values.isDefault !== (content?.isDefault ?? false)) {
        try {
          await companyContentsService.setDefault(saved._id, values.isDefault);
        } catch (error) {
          defaultError = error;
        }
      }
      return { defaultError };
    },
    onSuccess: ({ defaultError }) => {
      void queryClient.invalidateQueries({ queryKey: [COMPANY_CONTENTS_QUERY_KEY] });
      toastSuccess(isCreate ? "Terms created." : "Terms updated.");
      if (defaultError) {
        showApiErrorToast(defaultError, "Saved, but unable to change the default terms.");
      }
      goTo(content ? config.viewHref(content._id) : config.listHref);
    },
    onError: (error) =>
      showApiErrorToast(
        error,
        isCreate ? "Unable to create terms." : "Unable to update terms."
      ),
  });

  const isSaving = saveMutation.isPending;
  const termsEditorRef = useRef<CompanyContentEntriesEditorRef>(null);

  const handleTermsSubmit = (values: TermsTemplateFormValues) => {
    if (!values.terms.length) {
      toastError("Add at least one term before saving.");
      return;
    }
    saveMutation.mutate(values);
  };

  const formInstanceKey = isCreate ? `terms-create-${pathname}` : `terms-edit-${content!._id}`;

  return (
    <FormProvider {...form}>
      <form
        key={formInstanceKey}
        id={FORM_ID}
        onSubmit={form.handleSubmit(handleTermsSubmit)}
        className="admin-record-form"
        noValidate
      >
        <ProductFormSection title="Terms details">
          <CompanyContentBaseFields
            contentType={config.contentType}
            isCreate={isCreate}
            isSaving={isSaving}
            toggles={
              canSetDefault ? (
                <FormField className="admin-record-form-toggle-field" label="Default terms">
                  <Controller
                    control={form.control}
                    name="isDefault"
                    render={({ field }) => (
                      <div className="admin-active-status-switch">
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isSaving}
                          label="Default terms"
                        />
                        <span
                          className={cn(
                            "admin-active-status-switch-label",
                            field.value
                              ? "admin-active-status-switch-label--on"
                              : "admin-active-status-switch-label--off"
                          )}
                        >
                          {field.value ? "Yes" : "No"}
                        </span>
                      </div>
                    )}
                  />
                </FormField>
              ) : null
            }
          />
        </ProductFormSection>
        <ProductFormSection
          title="Terms"
          actions={
            termsDraftUi.composerOpen ? null : (
              <Button
                type="button"
                size="sm"
                variant="primary"
                className="admin-enquiry-requirement-form-btn"
                disabled={isSaving}
                onClick={() => termsEditorRef.current?.openComposer()}
              >
                <HiOutlinePlus className="h-4 w-4" aria-hidden />
                Add term
              </Button>
            )
          }
        >
          <CompanyContentEntriesEditor
            key={`${formInstanceKey}-entries`}
            ref={termsEditorRef}
            mode="terms"
            fields={fields}
            append={append}
            update={update}
            remove={remove}
            disabled={isSaving}
            onDraftUiChange={setTermsDraftUi}
          />
        </ProductFormSection>
        <AdminRecordFormActions
          formId={FORM_ID}
          cancelHref={cancelHref}
          submitLabel={isCreate ? config.createLabel : "Save changes"}
          isLoading={isSaving}
        />
      </form>
    </FormProvider>
  );
}

interface PrivacyPolicyFormProps {
  content?: CompanyContent;
  cancelHref: string;
  canSetDefault: boolean;
}

function PrivacyPolicyForm({ content, cancelHref, canSetDefault }: PrivacyPolicyFormProps) {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const config = VARIANTS.privacy;
  const isCreate = !content;

  const form = useForm<PrivacyPolicyFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(privacyPolicyFormSchema) as Resolver<PrivacyPolicyFormValues>,
    defaultValues: isCreate ? createPrivacyFormDefaults() : toPrivacyFormValues(content),
  });
  const { fields, append, update, remove } = useFieldArray({
    control: form.control,
    name: "policies",
  });
  const [policiesDraftUi, setPoliciesDraftUi] = useState<CompanyContentEntriesDraftUi>({
    composerOpen: false,
  });

  useEffect(() => {
    if (isCreate) {
      form.reset(createPrivacyFormDefaults());
      setPoliciesDraftUi({ composerOpen: false });
      return;
    }
    if (content) form.reset(toPrivacyFormValues(content));
  }, [isCreate, content, form, pathname]);

  const saveMutation = useMutation({
    mutationFn: async (values: PrivacyPolicyFormValues) => {
      const { data: saved } = content
        ? await companyContentsService.update(content._id, mapPrivacyFormToUpdatePayload(values))
        : await companyContentsService.create({
            ...mapPrivacyFormToCreatePayload(values),
            isDefault: false,
          });

      let defaultError: unknown = null;
      if (canSetDefault && values.isDefault !== (content?.isDefault ?? false)) {
        try {
          await companyContentsService.setDefault(saved._id, values.isDefault);
        } catch (error) {
          defaultError = error;
        }
      }
      return { defaultError };
    },
    onSuccess: ({ defaultError }) => {
      void queryClient.invalidateQueries({ queryKey: [COMPANY_CONTENTS_QUERY_KEY] });
      toastSuccess(isCreate ? "Privacy policy created." : "Privacy policy updated.");
      if (defaultError) {
        showApiErrorToast(defaultError, "Saved, but unable to change the default privacy policy.");
      }
      goTo(content ? config.viewHref(content._id) : config.listHref);
    },
    onError: (error) =>
      showApiErrorToast(
        error,
        isCreate ? "Unable to create privacy policy." : "Unable to update privacy policy."
      ),
  });

  const isSaving = saveMutation.isPending;
  const policiesEditorRef = useRef<CompanyContentEntriesEditorRef>(null);

  const handlePrivacySubmit = (values: PrivacyPolicyFormValues) => {
    if (!values.policies.length) {
      toastError("Add at least one policy entry before saving.");
      return;
    }
    saveMutation.mutate(values);
  };

  const formInstanceKey = isCreate
    ? `privacy-create-${pathname}`
    : `privacy-edit-${content!._id}`;

  return (
    <FormProvider {...form}>
      <form
        key={formInstanceKey}
        id={FORM_ID}
        onSubmit={form.handleSubmit(handlePrivacySubmit)}
        className="admin-record-form"
        noValidate
      >
        <ProductFormSection title="Policy details">
          <CompanyContentBaseFields
            contentType={config.contentType}
            isCreate={isCreate}
            isSaving={isSaving}
            toggles={
              canSetDefault ? (
                <FormField className="admin-record-form-toggle-field" label="Default privacy policy">
                  <Controller
                    control={form.control}
                    name="isDefault"
                    render={({ field }) => (
                      <div className="admin-active-status-switch">
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                          disabled={isSaving}
                          label="Default privacy policy"
                        />
                        <span
                          className={cn(
                            "admin-active-status-switch-label",
                            field.value
                              ? "admin-active-status-switch-label--on"
                              : "admin-active-status-switch-label--off"
                          )}
                        >
                          {field.value ? "Yes" : "No"}
                        </span>
                      </div>
                    )}
                  />
                </FormField>
              ) : null
            }
          />
        </ProductFormSection>
        <ProductFormSection
          title="Policies"
          actions={
            policiesDraftUi.composerOpen ? null : (
              <Button
                type="button"
                size="sm"
                variant="primary"
                className="admin-enquiry-requirement-form-btn"
                disabled={isSaving}
                onClick={() => policiesEditorRef.current?.openComposer()}
              >
                <HiOutlinePlus className="h-4 w-4" aria-hidden />
                Add policy
              </Button>
            )
          }
        >
          <CompanyContentEntriesEditor
            key={`${formInstanceKey}-entries`}
            ref={policiesEditorRef}
            mode="policies"
            fields={fields}
            append={append}
            update={update}
            remove={remove}
            disabled={isSaving}
            onDraftUiChange={setPoliciesDraftUi}
          />
        </ProductFormSection>
        <AdminRecordFormActions
          formId={FORM_ID}
          cancelHref={cancelHref}
          submitLabel={isCreate ? config.createLabel : "Save changes"}
          isLoading={isSaving}
        />
      </form>
    </FormProvider>
  );
}

interface CompanyContentRecordPanelProps {
  mode: AdminRecordMode;
  variant: CompanyContentVariant;
  contentId?: string;
}

export function CompanyContentRecordPanel({
  mode,
  variant,
  contentId,
}: CompanyContentRecordPanelProps) {
  const { canCreate, canEdit, canView, isReady } = useAdminModuleAccess(
    COMPANY_CONTENTS_MODULE_ID
  );
  const config = VARIANTS[variant];

  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const title = isCreate ? config.createTitle : isEdit ? config.editTitle : config.viewTitle;

  const contentQuery = useQuery({
    queryKey: [COMPANY_CONTENTS_QUERY_KEY, contentId],
    queryFn: () => companyContentsService.getById(contentId!),
    enabled: !isCreate && Boolean(contentId),
  });

  // A record of the other content type must not open under this variant.
  const record = contentQuery.data?.data;
  const content = record?.contentType === config.contentType ? record : undefined;

  const loadError =
    contentQuery.error instanceof ApiError
      ? contentQuery.error.message
      : contentQuery.isError || (!isCreate && record && !content)
        ? config.loadError
        : null;

  const accessDenied =
    isReady &&
    ((isCreate && !canCreate) || ((isEdit || isView) && !canView) || (isEdit && !canEdit));

  if (accessDenied) {
    return (
      <AdminRecordPage title={title} backHref={config.listHref}>
        <ErrorState
          title="Access restricted"
          message="You do not have permission to open this page."
        />
      </AdminRecordPage>
    );
  }

  if (!isCreate && contentQuery.isLoading) {
    return (
      <AdminRecordPage title={title} backHref={config.listHref}>
        <Skeleton className="admin-record-skeleton" />
      </AdminRecordPage>
    );
  }

  if (!isCreate && (loadError || !content)) {
    return (
      <AdminRecordPage title={title} backHref={config.listHref}>
        <ErrorState message={loadError ?? config.loadError} />
      </AdminRecordPage>
    );
  }

  if (isView && content) {
    return (
      <AdminRecordPage
        title={content.title || title}
        backHref={config.listHref}
        actions={
          canEdit ? (
            <AdminRecordEditLinkAction
              href={config.editHref(content._id)}
              label={config.editLabel}
            />
          ) : undefined
        }
      >
        <CompanyContentViewContent variant={variant} content={content} />
      </AdminRecordPage>
    );
  }

  const cancelHref = content ? config.viewHref(content._id) : config.listHref;

  return (
    <AdminRecordPage title={title} backHref={config.listHref}>
      <AdminRecordPanel>
        {variant === "terms" ? (
          <TermsTemplateForm content={content} cancelHref={cancelHref} canSetDefault={canEdit} />
        ) : (
          <PrivacyPolicyForm
            content={content}
            cancelHref={cancelHref}
            canSetDefault={canEdit}
          />
        )}
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}
