"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { HiOutlineUserPlus, HiOutlineUsers } from "react-icons/hi2";
import { AdminSelect } from "@/components/shared/admin-select";
import { AdminPhoneFormField } from "@/components/shared/admin-phone-field";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { Button } from "@/components/ui/button";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { businessContactsService } from "@/features/admin/contact-management/business-contacts/services/business-contacts.service";
import type { BusinessContact } from "@/features/admin/contact-management/business-contacts/types/business-contact.types";
import { EnquiryProductRequirementsEditor } from "@/features/admin/sales/enquiries/components/enquiry-product-requirements-editor";
import type { ProductRequirementSeedLabel } from "@/features/admin/sales/enquiries/components/enquiry-product-requirements-editor";
import {
  createEnquiryFormDefaults,
  enquiryFormSchema,
  type EnquiryFormValues,
} from "@/features/admin/sales/enquiries/schemas/enquiry.schema";
import { adminFormValidation } from "@/lib/constants/form.constants";
import {
  ENQUIRY_SOURCE_OPTIONS,
  ENQUIRY_STATUS_OPTIONS,
} from "@/lib/constants/enquiries.constants";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { parseStoredPhone } from "@/lib/utils/phone";
import { combinePhone } from "@/lib/utils/phone";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { EnquiryAttachmentsEditor } from "@/features/admin/sales/enquiries/components/enquiry-attachments-editor";
export const ENQUIRY_FORM_ID = "enquiry-form";

interface EnquiryFormProps {
  mode: "create" | "edit";
  clientCategoryId?: string;
  initialValues?: Partial<EnquiryFormValues>;
  /** After client create + enquiry fail: load contact into Existing mode without resetting the form. */
  recoverExistingClientId?: string | null;
  productRequirementSeedLabels?: ProductRequirementSeedLabel[];
  onSubmit: (values: EnquiryFormValues) => void;
  isSaving?: boolean;
}

function ClientModeToggle({
  value,
  disabled,
  onChange,
}: {
  value: "existing" | "new";
  disabled?: boolean;
  onChange: (mode: "existing" | "new") => void;
}) {
  return (
    <div
      className="admin-enquiry-client-mode-segmented"
      role="tablist"
      aria-label="Client mode"
    >
      <span
        className={`admin-enquiry-client-mode-segmented__thumb${
          value === "new" ? " admin-enquiry-client-mode-segmented__thumb--new" : ""
        }`}
        aria-hidden
      />
      <button
        type="button"
        role="tab"
        aria-selected={value === "existing"}
        className={`admin-enquiry-client-mode-segmented__btn${
          value === "existing" ? " admin-enquiry-client-mode-segmented__btn--active" : ""
        }`}
        disabled={disabled}
        onClick={() => onChange("existing")}
      >
        <span className="admin-enquiry-client-mode-segmented__inner">
          <HiOutlineUsers className="admin-enquiry-client-mode-segmented__icon" aria-hidden />
          <span className="admin-enquiry-client-mode-segmented__label">Existing</span>
        </span>
      </button>
      <button
        type="button"
        role="tab"
        aria-selected={value === "new"}
        className={`admin-enquiry-client-mode-segmented__btn${
          value === "new" ? " admin-enquiry-client-mode-segmented__btn--active" : ""
        }`}
        disabled={disabled}
        onClick={() => onChange("new")}
      >
        <span className="admin-enquiry-client-mode-segmented__inner">
          <HiOutlineUserPlus className="admin-enquiry-client-mode-segmented__icon" aria-hidden />
          <span className="admin-enquiry-client-mode-segmented__label">New</span>
        </span>
      </button>
    </div>
  );
}

export function EnquiryForm({
  mode,
  clientCategoryId,
  initialValues,
  recoverExistingClientId,
  productRequirementSeedLabels,
  onSubmit,
  isSaving = false,
}: EnquiryFormProps) {
  const isCreate = mode === "create";
  const form = useForm<EnquiryFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(enquiryFormSchema),
    defaultValues: createEnquiryFormDefaults(initialValues),
  });

  const { fields, append, update, remove } = useFieldArray({
    control: form.control,
    name: "productRequirements",
  });

  const skipNextInitialResetRef = useRef(false);
  const lastAppliedRecoveryClientIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (skipNextInitialResetRef.current) {
      skipNextInitialResetRef.current = false;
      return;
    }
    form.reset(createEnquiryFormDefaults(initialValues));
  }, [initialValues, form]);

  const clientMode = form.watch("clientMode");
  const selectedClientId = form.watch("clientId") ?? "";
  const selectedClientName = form.watch("clientName") ?? "";
  const phoneNational = form.watch("phoneNationalNumber");
  const debouncedPhone = useDebouncedValue(phoneNational ?? "", 400);
  const [clientSearchInput, setClientSearchInput] = useState("");
  const debouncedClientSearch = useDebouncedValue(clientSearchInput, 350);

  const clientsQuery = useQuery({
    queryKey: [
      "business-contacts",
      "enquiry-client-options",
      clientCategoryId,
      debouncedClientSearch,
    ],
    queryFn: () =>
      businessContactsService.list({
        page: 1,
        perPage: 50,
        search: debouncedClientSearch || undefined,
        businessCategoryId: clientCategoryId,
        status: "active",
        sort: "name",
        order: "asc",
      }),
    enabled: clientMode === "existing" && Boolean(clientCategoryId),
  });

  const duplicatePhoneQuery = useQuery({
    queryKey: ["business-contacts", "duplicate-phone", debouncedPhone, clientCategoryId],
    queryFn: () =>
      businessContactsService.list({
        page: 1,
        perPage: 5,
        search: debouncedPhone.replace(/\D/g, ""),
        businessCategoryId: clientCategoryId,
        status: "active",
      }),
    enabled:
      clientMode === "new" &&
      Boolean(clientCategoryId) &&
      debouncedPhone.replace(/\D/g, "").length >= 6,
  });

  const clientRows = clientsQuery.data?.data ?? [];

  const applySelectedClient = useCallback(
    (contact: BusinessContact) => {
      const phone = parseStoredPhone(contact.phoneNumber);
      form.setValue("clientMode", "existing", { shouldValidate: true });
      form.setValue("clientId", contact._id, { shouldValidate: true });
      form.setValue("clientName", contact.name, { shouldValidate: true });
      form.setValue("phoneCountryCode", DEFAULT_PHONE_COUNTRY_CODE, {
        shouldValidate: true,
      });
      form.setValue("phoneNationalNumber", phone.nationalNumber, { shouldValidate: true });
      form.setValue("clientEmail", contact.email ?? "", { shouldValidate: true });
    },
    [form]
  );

  useEffect(() => {
    if (!recoverExistingClientId || recoverExistingClientId === lastAppliedRecoveryClientIdRef.current) {
      return;
    }
    let cancelled = false;
    skipNextInitialResetRef.current = true;
    void businessContactsService
      .getById(recoverExistingClientId)
      .then((response) => {
        if (cancelled) return;
        applySelectedClient(response.data);
        lastAppliedRecoveryClientIdRef.current = recoverExistingClientId;
      })
      .catch(() => {
        if (cancelled) return;
        form.setValue("clientMode", "existing", { shouldValidate: true });
        form.setValue("clientId", recoverExistingClientId, { shouldValidate: true });
        lastAppliedRecoveryClientIdRef.current = recoverExistingClientId;
      });
    return () => {
      cancelled = true;
    };
  }, [recoverExistingClientId, applySelectedClient, form]);

  const clientOptions = useMemo(() => {
    const options = clientRows.map((row) => ({
      value: row._id,
      label: row.contactCode
        ? `${row.name} · ${row.phoneNumber} (${row.contactCode})`
        : `${row.name} · ${row.phoneNumber}`,
    }));
    if (selectedClientId && !options.some((option) => option.value === selectedClientId)) {
      const label = selectedClientName.trim() ? selectedClientName : "Selected client";
      return [{ value: selectedClientId, label }, ...options];
    }
    return options;
  }, [clientRows, selectedClientId, selectedClientName]);

  const duplicateMatches = duplicatePhoneQuery.data?.data ?? [];
  const attachments = form.watch("attachments") ?? [];

  const productRequirementsError = form.formState.errors.productRequirements;
  const productRequirementsRootError =
    typeof productRequirementsError?.message === "string"
      ? productRequirementsError.message
      : undefined;

  return (
    <form
      id={ENQUIRY_FORM_ID}
      className="admin-record-form admin-enquiry-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="admin-product-record-form-sections">
        <ProductFormSection title="Client">
          <ClientModeToggle
            value={clientMode}
            disabled={isSaving}
            onChange={(next) => {
              form.setValue("clientMode", next, { shouldValidate: true });
              if (next === "existing") {
                setClientSearchInput("");
              }
            }}
          />
          {clientMode === "existing" ? (
            <AdminRecordFormGrid className="admin-enquiry-client-fields admin-enquiry-client-fields--client-source">
              <FormField
                label="Client"
                error={form.formState.errors.clientId?.message}
                required
              >
                <AdminSelect
                  enableSearch
                  searchValue={clientSearchInput}
                  onSearchChange={setClientSearchInput}
                  searchPlaceholder="Search clients…"
                  options={clientOptions}
                  value={form.watch("clientId") ?? ""}
                  placeholder={
                    !clientCategoryId
                      ? "Client category is not configured"
                      : clientsQuery.isLoading
                        ? "Loading clients…"
                        : "Select client"
                  }
                  isLoading={clientsQuery.isLoading}
                  disabled={isSaving || !clientCategoryId}
                  hasError={!!form.formState.errors.clientId}
                  onChange={(event) => {
                    const contact = clientRows.find((row) => row._id === event.target.value);
                    if (contact) {
                      applySelectedClient(contact);
                    } else {
                      form.setValue("clientId", event.target.value, { shouldValidate: true });
                    }
                  }}
                />
              </FormField>
              <FormField
                label="Source"
                error={form.formState.errors.source?.message}
                required
              >
                <AdminSelect
                  options={ENQUIRY_SOURCE_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  placeholder="Select source"
                  value={form.watch("source") ?? ""}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.source}
                  onChange={(event) =>
                    form.setValue("source", event.target.value as EnquiryFormValues["source"], {
                      shouldValidate: true,
                    })
                  }
                />
              </FormField>
            </AdminRecordFormGrid>
          ) : (
            <AdminRecordFormGrid className="admin-enquiry-client-fields admin-enquiry-client-fields--client-source">
              <FormField
                label="Client name"
                error={form.formState.errors.clientName?.message}
                required
              >
                <Input
                  {...form.register("clientName")}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.clientName}
                />
              </FormField>
              <FormField
                label="Source"
                error={form.formState.errors.source?.message}
                required
              >
                <AdminSelect
                  options={ENQUIRY_SOURCE_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  placeholder="Select source"
                  value={form.watch("source") ?? ""}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.source}
                  onChange={(event) =>
                    form.setValue("source", event.target.value as EnquiryFormValues["source"], {
                      shouldValidate: true,
                    })
                  }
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
              <FormField label="Email" error={form.formState.errors.clientEmail?.message}>
                <Input
                  type="email"
                  {...form.register("clientEmail")}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.clientEmail}
                />
              </FormField>
              {duplicateMatches.length > 0 ? (
                <div className="admin-enquiry-duplicate-hint admin-record-form-span-full">
                  <p>
                    A client with a similar phone may already exist. Use an existing contact
                    instead of creating a duplicate:
                  </p>
                  <ul className="admin-enquiry-duplicate-hint__actions">
                    {duplicateMatches.map((row) => (
                      <li key={row._id}>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          disabled={isSaving}
                          onClick={() => applySelectedClient(row)}
                        >
                          Use {row.name}
                          {row.contactCode ? ` (${row.contactCode})` : ""}
                        </Button>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </AdminRecordFormGrid>
          )}
          {!isCreate ? (
            <AdminRecordFormGrid className="admin-enquiry-client-fields">
              <FormField
                label="Date & time"
                error={form.formState.errors.enquiryDateTime?.message}
                required
              >
                <Input
                  type="datetime-local"
                  {...form.register("enquiryDateTime")}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.enquiryDateTime}
                />
              </FormField>
              <FormField
                label="Enquiry status"
                error={form.formState.errors.enquiryStatus?.message}
                required
              >
                <AdminSelect
                  options={ENQUIRY_STATUS_OPTIONS.map((option) => ({
                    value: option.value,
                    label: option.label,
                  }))}
                  value={form.watch("enquiryStatus") ?? "new"}
                  disabled={isSaving}
                  hasError={!!form.formState.errors.enquiryStatus}
                  onChange={(event) =>
                    form.setValue(
                      "enquiryStatus",
                      event.target.value as NonNullable<EnquiryFormValues["enquiryStatus"]>,
                      { shouldValidate: true }
                    )
                  }
                />
              </FormField>
            </AdminRecordFormGrid>
          ) : null}
        </ProductFormSection>

        <ProductFormSection title="Product requirements">
          <EnquiryProductRequirementsEditor
            fields={fields}
            append={append}
            update={update}
            remove={remove}
            disabled={isSaving}
            isCreate={isCreate}
            rootArrayError={productRequirementsRootError}
            seedLabels={productRequirementSeedLabels}
          />
        </ProductFormSection>

        <ProductFormSection title="Additional details">
          <AdminRecordFormGrid>
            <FormField
              className="admin-record-form-span-full"
              label="Original message"
              error={form.formState.errors.originalMessage?.message}
            >
              <Textarea rows={4} disabled={isSaving} {...form.register("originalMessage")} />
            </FormField>
            {isCreate ? (
              <FormField
                className="admin-record-form-span-full"
                label="Internal notes"
                error={form.formState.errors.internalNotes?.message}
              >
                <Textarea rows={3} disabled={isSaving} {...form.register("internalNotes")} />
              </FormField>
            ) : null}
            {isCreate ? (
              <FormField className="admin-record-form-span-full" label="Attachments">
                <EnquiryAttachmentsEditor
                  value={attachments}
                  disabled={isSaving}
                  onChange={(next) =>
                    form.setValue("attachments", next, { shouldValidate: true, shouldDirty: true })
                  }
                />
              </FormField>
            ) : null}
          </AdminRecordFormGrid>
        </ProductFormSection>
      </div>
    </form>
  );
}