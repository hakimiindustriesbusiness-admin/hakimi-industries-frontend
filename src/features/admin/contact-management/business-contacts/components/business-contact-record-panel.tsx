"use client";

import { useEffect, useMemo } from "react";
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
import { AdminSelect } from "@/components/shared/admin-select";
import { BusinessContactViewContent } from "@/features/admin/contact-management/business-contacts/components/business-contact-view-content";
import {
  businessContactFormSchema,
  type BusinessContactFormValues,
} from "@/features/admin/contact-management/business-contacts/schemas/business-contact.schema";
import { businessContactsService } from "@/features/admin/contact-management/business-contacts/services/business-contacts.service";
import { businessCategoriesService } from "@/features/admin/contact-management/business-categories/services/business-categories.service";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { combinePhone, parseStoredPhone } from "@/lib/utils/phone";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { adminRoutes } from "@/config/admin-routes.config";
import {
  BUSINESS_CONTACTS_MODULE_ID,
  BUSINESS_CONTACTS_QUERY_KEY,
} from "@/lib/constants/business-contacts.constants";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";

const FORM_ID = "business-contact-form";

const FORM_DEFAULTS: BusinessContactFormValues = {
  name: "",
  phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
  phoneNationalNumber: "",
  businessCategoryId: "",
  email: "",
  status: "active",
};

function listHref() {
  return adminRoutes.businessContacts;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Add Contact";
  if (mode === "edit") return "Edit Contact";
  return "Business contact";
}

interface BusinessContactRecordPanelProps {
  mode: AdminRecordMode;
  contactId?: string;
}

export function BusinessContactRecordPanel({ mode, contactId }: BusinessContactRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const { canCreate, canEdit, canView, isReady } = useAdminModuleAccess(
    BUSINESS_CONTACTS_MODULE_ID
  );

  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const activeCategoriesQuery = useQuery({
    queryKey: ["business-categories", "active-options"],
    queryFn: () => businessCategoriesService.listActive(),
    enabled: !isView,
  });

  const categoryOptions = useMemo(() => {
    const rows = activeCategoriesQuery.data?.data ?? [];
    return [...rows]
      .sort((a, b) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name))
      .map((category) => ({
        value: category._id,
        label: category.name,
      }));
  }, [activeCategoriesQuery.data?.data]);

  const contactQuery = useQuery({
    queryKey: [BUSINESS_CONTACTS_QUERY_KEY, contactId],
    queryFn: () => businessContactsService.getById(contactId!),
    enabled: !isCreate && Boolean(contactId),
  });

  const contact = contactQuery.data?.data;

  const form = useForm<BusinessContactFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(businessContactFormSchema),
    defaultValues: FORM_DEFAULTS,
  });

  useEffect(() => {
    if (!isCreate) return;
    form.reset(FORM_DEFAULTS);
  }, [isCreate, form]);

  useEffect(() => {
    if (!contact || isCreate) return;
    const parsedPhone = parseStoredPhone(contact.phoneNumber);
    form.reset({
      name: contact.name,
      phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
      phoneNationalNumber: parsedPhone.nationalNumber,
      businessCategoryId: contact.businessCategoryId,
      email: contact.email ?? "",
      status: contact.status,
    });
  }, [contact, isCreate, form]);

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [BUSINESS_CONTACTS_QUERY_KEY] });
  };

  const createMutation = useMutation({
    mutationFn: (values: BusinessContactFormValues) =>
      businessContactsService.create({
        name: values.name,
        phoneNumber: combinePhone(values.phoneCountryCode, values.phoneNationalNumber),
        businessCategoryId: values.businessCategoryId,
        email: values.email || undefined,
        status: values.status,
      }),
    onSuccess: () => {
      invalidateList();
      toastSuccess("Business contact created.");
      goTo(listHref());
    },
    onError: (error) => showApiErrorToast(error, "Unable to create business contact."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: BusinessContactFormValues) => {
      if (!contactId) throw new Error("Missing contact id.");
      return businessContactsService.update(contactId, {
        name: values.name,
        phoneNumber: combinePhone(values.phoneCountryCode, values.phoneNationalNumber),
        businessCategoryId: values.businessCategoryId,
        email: values.email || undefined,
        status: values.status,
      });
    },
    onSuccess: () => {
      invalidateList();
      if (contactId) {
        void queryClient.invalidateQueries({
          queryKey: [BUSINESS_CONTACTS_QUERY_KEY, contactId],
        });
      }
      toastSuccess("Business contact updated.");
      if (contactId) {
        goTo(adminRoutes.businessContactView(contactId));
      }
    },
    onError: (error) => showApiErrorToast(error, "Unable to update business contact."),
  });

  const categoriesLoadError =
    activeCategoriesQuery.error instanceof ApiError
      ? activeCategoriesQuery.error.message
      : activeCategoriesQuery.isError
        ? "Unable to load business categories."
        : null;

  const loadError =
    contactQuery.error instanceof ApiError
      ? contactQuery.error.message
      : contactQuery.isError
        ? "Unable to load business contact."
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
    : contactId
      ? adminRoutes.businessContactView(contactId)
      : listHref();

  const headerActions =
    isView && contactId && canEdit ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.businessContactEdit(contactId)}
        label="Edit contact"
      />
    ) : undefined;

  if (!isCreate && contactQuery.isLoading) {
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

  if (isView && contact) {
    return (
      <AdminRecordPage
        title={contact.name || recordTitle(mode)}
        description={contact.contactCode ? `Code ${contact.contactCode}` : undefined}
        backHref={listHref()}
        actions={headerActions}
      >
        <BusinessContactViewContent contact={contact} />
      </AdminRecordPage>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;
  const onSubmit = form.handleSubmit((values) => {
    if (isCreate) {
      createMutation.mutate(values);
    } else {
      updateMutation.mutate(values);
    }
  });

  const categoryFieldId = "business-contact-category";

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      description={
        !isCreate && contact?.contactCode ? `Code ${contact.contactCode}` : undefined
      }
      backHref={listHref()}
    >
      <AdminRecordPanel>
        {categoriesLoadError ? (
          <ErrorState className="mb-4" message={categoriesLoadError} />
        ) : null}
        <form id={FORM_ID} onSubmit={onSubmit} className="admin-record-form" noValidate>
          <ProductFormSection title="Contact information">
            <AdminRecordFormGrid>
              {!isCreate && contact?.contactCode ? (
                <FormField label="Contact code" className="admin-record-form-span-full">
                  <Input
                    value={contact.contactCode}
                    readOnly
                    disabled
                    className="admin-input-readonly"
                  />
                </FormField>
              ) : null}
              <FormField
                label="Contact name"
                error={form.formState.errors.name?.message}
                required
                className="admin-record-form-span-full"
              >
                <Input
                  {...form.register("name")}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.name}
                  autoFocus={isCreate}
                />
              </FormField>
              <AdminPhoneFormField
                control={form.control}
                setValue={form.setValue}
                errors={form.formState.errors}
                countryCodeName="phoneCountryCode"
                nationalNumberName="phoneNationalNumber"
                label="Phone number"
                required
                fixedCountryCode={DEFAULT_PHONE_COUNTRY_CODE}
                disabled={isSaving}
              />
              <FormField
                label="Business category"
                error={form.formState.errors.businessCategoryId?.message}
                required
                htmlFor={categoryFieldId}
              >
                <AdminSelect
                  id={categoryFieldId}
                  options={categoryOptions}
                  value={form.watch("businessCategoryId")}
                  placeholder={
                    activeCategoriesQuery.isLoading ? "Loading categories…" : "Select category"
                  }
                  disabled={isSaving || activeCategoriesQuery.isLoading}
                  hasError={!!form.formState.errors.businessCategoryId}
                  onChange={(event) => {
                    form.setValue("businessCategoryId", event.target.value, {
                      shouldValidate: true,
                    });
                  }}
                />
              </FormField>
              <FormField label="Email" error={form.formState.errors.email?.message}>
                <Input
                  type="email"
                  autoComplete="email"
                  {...form.register("email")}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.email}
                />
              </FormField>
              <FormField
                className="admin-record-form-toggle-field admin-record-form-span-full"
                label="Status"
                error={form.formState.errors.status?.message}
              >
                <Controller
                  control={form.control}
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
            </AdminRecordFormGrid>
          </ProductFormSection>
          <AdminRecordFormActions
            formId={FORM_ID}
            cancelHref={cancelHref}
            submitLabel="Save"
            isLoading={isSaving}
            submitDisabled={activeCategoriesQuery.isLoading}
          />
        </form>
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}