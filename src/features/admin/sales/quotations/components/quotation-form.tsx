"use client";

import { useEffect, useMemo, useState } from "react";
import { HiOutlinePlus } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { Controller, useFieldArray, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQuery } from "@tanstack/react-query";
import { AdminSelect } from "@/components/shared/admin-select";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { ProductFormSection } from "@/features/admin/products/catalog/components/product-form-section";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QuotationPdfExpiryVisibilityControl } from "@/features/admin/sales/quotations/components/quotation-pdf-expiry-visibility";
import { businessContactsService } from "@/features/admin/contact-management/business-contacts/services/business-contacts.service";
import { enquiriesService } from "@/features/admin/sales/enquiries/services/enquiries.service";
import { QuotationItemsEditor } from "@/features/admin/sales/quotations/components/quotation-items-editor";
import { companyContentsService } from "@/features/admin/company-content/services/company-contents.service";
import { QuotationSummaryPanel } from "@/features/admin/sales/quotations/components/quotation-summary-panel";
import { QuotationLegalSummaryPanel } from "@/features/admin/sales/quotations/components/quotation-legal-summary-panel";
import {
  buildPrivacySnapshotFromContent,
  buildTermsSnapshotFromTemplate,
  createQuotationFormDefaults,
  mapLineFormToPayload,
  quotationFormSchema,
  type QuotationFormValues,
} from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { quotationsService } from "@/features/admin/sales/quotations/services/quotations.service";
import type { CalculateQuotationResult } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  previewQuotationTotals,
  emptyQuotationTotalsPreview,
} from "@/features/admin/sales/quotations/utils/quotation-totals-preview";
import type { QuotationSupplyTypeValue } from "@/lib/constants/quotations.constants";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { adminFormValidation } from "@/lib/constants/form.constants";
import { COMPANY_CONTENTS_QUERY_KEY } from "@/lib/constants/company-contents.constants";
import {
  QUOTATION_CURRENCY_OPTIONS,
  type QuotationCurrencyValue,
} from "@/lib/constants/quotations.constants";
import { INDIAN_STATE_OPTIONS, indianStateByCode } from "@/lib/constants/indian-states.constants";
import { showApiErrorToast } from "@/lib/feedback/toast";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";

export const QUOTATION_FORM_ID = "quotation-form";

interface QuotationFormProps {
  mode: "create" | "edit";
  initialValues?: Partial<QuotationFormValues>;
  quotationId?: string;
  savedQuotation?: Quotation | null;
  onSubmit: (values: QuotationFormValues) => void;
  isSaving?: boolean;
}

export function QuotationForm({
  mode,
  initialValues,
  quotationId,
  savedQuotation,
  onSubmit,
  isSaving = false,
}: QuotationFormProps) {
  const form = useForm<QuotationFormValues>({
    ...adminFormValidation,
    resolver: zodResolver(quotationFormSchema),
    defaultValues: createQuotationFormDefaults(initialValues),
  });

  const { fields, append, remove, replace, update } = useFieldArray({
    control: form.control,
    name: "items",
  });

  useEffect(() => {
    form.reset(createQuotationFormDefaults(initialValues));
  }, [initialValues, form]);

  const [clientSearchInput, setClientSearchInput] = useState("");
  const [enquirySearchInput, setEnquirySearchInput] = useState("");
  const debouncedClientSearch = useDebouncedValue(clientSearchInput, 350);
  const selectedClientId = form.watch("clientId") ?? "";
  const selectedEnquiryId = form.watch("enquiryId") ?? "";

  const termsTemplatesQuery = useQuery({
    queryKey: [COMPANY_CONTENTS_QUERY_KEY, "quotation-templates"],
    queryFn: () => companyContentsService.listTermsTemplates("quotation"),
  });

  const privacyPoliciesQuery = useQuery({
    queryKey: [COMPANY_CONTENTS_QUERY_KEY, "privacy_policy", "quotation-options"],
    queryFn: () =>
      companyContentsService.list({
        contentType: "privacy_policy",
        status: "active",
        perPage: 100,
        sortBy: "title",
        sortOrder: "asc",
      }),
  });

  const termsTemplates = termsTemplatesQuery.data?.data ?? [];

  const termsTemplateOptions = useMemo(
    () =>
      termsTemplates.map((row) => ({
        value: row._id,
        label: row.isDefault ? `${row.title} (Default)` : row.title,
      })),
    [termsTemplates]
  );

  const privacyPolicies = privacyPoliciesQuery.data?.data ?? [];

  const privacyPolicyOptions = useMemo(
    () =>
      privacyPolicies.map((row) => ({
        value: row._id,
        label: row.isDefault ? `${row.title} (Default)` : row.title,
      })),
    [privacyPolicies]
  );

  const selectedTermsTemplateId = form.watch("termsTemplateId");
  const selectedPrivacyPolicyId = form.watch("privacyPolicyId");

  const termsSummarySnapshot = useMemo(() => {
    const fromTemplate = buildTermsSnapshotFromTemplate(selectedTermsTemplateId, termsTemplates);
    if (fromTemplate) return fromTemplate;
    return savedQuotation?.termsAndConditions ?? null;
  }, [selectedTermsTemplateId, termsTemplates, savedQuotation?.termsAndConditions]);

  const privacySummarySnapshot = useMemo(() => {
    const fromSelection = buildPrivacySnapshotFromContent(
      selectedPrivacyPolicyId,
      privacyPolicies
    );
    if (fromSelection) return fromSelection;
    return savedQuotation?.privacyPolicy ?? null;
  }, [selectedPrivacyPolicyId, privacyPolicies, savedQuotation?.privacyPolicy]);

  const clientsQuery = useQuery({
    queryKey: ["business-contacts", "quotation-client-options", debouncedClientSearch],
    queryFn: () =>
      businessContactsService.list({
        page: 1,
        perPage: 50,
        search: debouncedClientSearch || undefined,
        status: "active",
        sort: "name",
        order: "asc",
      }),
  });

  const clientRows = clientsQuery.data?.data ?? [];
  const clientOptions = useMemo(() => {
    const options = clientRows.map((row) => ({
      value: row._id,
      label: row.contactCode
        ? `${row.name} · ${row.phoneNumber} (${row.contactCode})`
        : `${row.name} · ${row.phoneNumber}`,
    }));
    if (selectedClientId && !options.some((option) => option.value === selectedClientId)) {
      return [
        {
          value: selectedClientId,
          label: savedQuotation?.clientSnapshot.contactName ?? "Selected client",
        },
        ...options,
      ];
    }
    return options;
  }, [clientRows, selectedClientId, savedQuotation?.clientSnapshot.contactName]);

  const enquiriesQuery = useQuery({
    queryKey: ["enquiries", "by-client", selectedClientId],
    queryFn: () => enquiriesService.listByClient(selectedClientId, { perPage: 50 }),
    enabled: Boolean(selectedClientId),
  });

  const allEnquiryOptions = useMemo(
    () =>
      (enquiriesQuery.data?.data ?? []).map((row) => ({
        value: row._id,
        label: row.enquiryNumber
          ? `${row.enquiryNumber} · ${row.clientName ?? ""}`
          : row._id,
      })),
    [enquiriesQuery.data?.data]
  );

  const enquiryOptions = useMemo(() => {
    const query = enquirySearchInput.trim().toLowerCase();
    const filtered = query
      ? allEnquiryOptions.filter((option) => option.label.toLowerCase().includes(query))
      : allEnquiryOptions;

    if (
      selectedEnquiryId &&
      !filtered.some((option) => option.value === selectedEnquiryId)
    ) {
      const selected = allEnquiryOptions.find((option) => option.value === selectedEnquiryId);
      if (selected) {
        return [selected, ...filtered];
      }
    }
    return filtered;
  }, [allEnquiryOptions, enquirySearchInput, selectedEnquiryId]);

  const items = form.watch("items");
  const placeOfSupplyStateCode = form.watch("placeOfSupplyStateCode");
  const calculateSignature = useDebouncedValue(
    JSON.stringify({ items, placeOfSupplyStateCode }),
    500
  );

  const [calculatePreview, setCalculatePreview] = useState<CalculateQuotationResult | null>(null);
  const [calculateLoading, setCalculateLoading] = useState(false);
  const [showAddProductForm, setShowAddProductForm] = useState(false);

  useEffect(() => {
    if (!quotationId || items.length === 0) {
      setCalculatePreview(null);
      return;
    }
    const stateRow = indianStateByCode(placeOfSupplyStateCode);
    if (!stateRow) return;

    let cancelled = false;
    setCalculateLoading(true);
    void quotationsService
      .calculate(quotationId, {
        placeOfSupplyState: stateRow.stateName,
        placeOfSupplyStateCode: stateRow.value,
        items: items.map(mapLineFormToPayload),
      })
      .then((response) => {
        if (!cancelled) setCalculatePreview(response.data);
      })
      .catch((error) => {
        if (!cancelled) showApiErrorToast(error, "Unable to calculate totals.");
      })
      .finally(() => {
        if (!cancelled) setCalculateLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [calculateSignature, quotationId, items, placeOfSupplyStateCode]);

  const supplyTypeForPreview = useMemo((): QuotationSupplyTypeValue => {
    if (calculatePreview?.supplyType) return calculatePreview.supplyType;
    if (savedQuotation?.supplyType) return savedQuotation.supplyType;
    return "intra_state";
  }, [calculatePreview?.supplyType, savedQuotation?.supplyType]);

  const clientTotalsPreview = useMemo(
    () =>
      items.length > 0
        ? previewQuotationTotals(items, supplyTypeForPreview)
        : emptyQuotationTotalsPreview(supplyTypeForPreview),
    [items, supplyTypeForPreview]
  );

  const summarySource = useMemo(() => {
    if (calculatePreview) return calculatePreview;
    return clientTotalsPreview;
  }, [calculatePreview, clientTotalsPreview]);

  const itemsError = form.formState.errors.items;
  const itemsRootError =
    typeof itemsError?.message === "string" ? itemsError.message : undefined;

  const placeOptions = INDIAN_STATE_OPTIONS.map((row) => ({
    value: row.value,
    label: row.label,
  }));

  return (
    <form
      id={QUOTATION_FORM_ID}
      className="admin-record-form"
      noValidate
      onSubmit={form.handleSubmit(onSubmit)}
    >
      <div className="admin-product-record-form-sections">
        <ProductFormSection title="Customer">
          <AdminRecordFormGrid>
            <FormField label="Client" error={form.formState.errors.clientId?.message} required>
              <AdminSelect
                enableSearch
                searchValue={clientSearchInput}
                onSearchChange={setClientSearchInput}
                options={clientOptions}
                value={selectedClientId}
                placeholder={clientsQuery.isLoading ? "Loading clients…" : "Select client"}
                isLoading={clientsQuery.isLoading}
                disabled={isSaving}
                hasError={!!form.formState.errors.clientId}
                onChange={(event) => {
                  const contact = clientRows.find((row) => row._id === event.target.value);
                  form.setValue("clientId", event.target.value, { shouldValidate: true });
                  if (contact) {
                    form.setValue("gstin", "", { shouldValidate: true });
                    form.setValue("enquiryId", "", { shouldValidate: true });
                    setEnquirySearchInput("");
                  }
                }}
              />
            </FormField>
            <FormField label="Linked enquiry">
              <AdminSelect
                enableSearch
                searchValue={enquirySearchInput}
                onSearchChange={setEnquirySearchInput}
                searchPlaceholder="Search enquiries…"
                menuEmptyMessage="No enquiries match your search"
                options={enquiryOptions}
                value={selectedEnquiryId}
                placeholder={
                  !selectedClientId
                    ? "Select a client first"
                    : enquiriesQuery.isLoading
                      ? "Loading enquiries…"
                      : allEnquiryOptions.length === 0
                        ? "No enquiries for this client"
                        : "Select enquiry"
                }
                isLoading={enquiriesQuery.isLoading}
                loadingLabel="Loading enquiries…"
                disabled={isSaving || !selectedClientId}
                onChange={(event) =>
                  form.setValue("enquiryId", event.target.value, { shouldValidate: true })
                }
              />
            </FormField>
            <FormField label="GST Number">
              <Input
                {...form.register("gstin")}
                disabled={isSaving}
                placeholder="Enter 15-digit GST number"
                maxLength={15}
              />
            </FormField>
          </AdminRecordFormGrid>
        </ProductFormSection>

        <ProductFormSection title="Place of supply">
          <AdminRecordFormGrid>
            <FormField
              label="State"
              error={form.formState.errors.placeOfSupplyStateCode?.message}
              required
            >
              <AdminSelect
                options={placeOptions}
                value={placeOfSupplyStateCode}
                placeholder="Select state"
                disabled={isSaving}
                hasError={!!form.formState.errors.placeOfSupplyStateCode}
                onChange={(event) =>
                  form.setValue("placeOfSupplyStateCode", event.target.value, {
                    shouldValidate: true,
                  })
                }
              />
            </FormField>
          </AdminRecordFormGrid>
        </ProductFormSection>

        <ProductFormSection title="Quotation details">
          <div className="admin-quotation-details-rows">
            <AdminRecordFormGrid className="admin-quotation-details-policy-row">
              <FormField
                label="Currency"
                error={form.formState.errors.currency?.message}
              >
                <AdminSelect
                  options={QUOTATION_CURRENCY_OPTIONS}
                  value={form.watch("currency") ?? "INR"}
                  placeholder="Select currency"
                  disabled={isSaving}
                  hasError={!!form.formState.errors.currency}
                  onChange={(event) =>
                    form.setValue("currency", event.target.value as QuotationCurrencyValue, {
                      shouldValidate: true,
                    })
                  }
                />
              </FormField>
              <FormField label="Terms & Conditions">
                <AdminSelect
                  options={termsTemplateOptions}
                  value={form.watch("termsTemplateId") ?? ""}
                  placeholder={
                    termsTemplatesQuery.isLoading
                      ? "Loading terms…"
                      : "Select terms & conditions"
                  }
                  isLoading={termsTemplatesQuery.isLoading}
                  disabled={isSaving}
                  onChange={(event) =>
                    form.setValue("termsTemplateId", event.target.value, { shouldDirty: true })
                  }
                />
              </FormField>
              <FormField label="Privacy Policy">
                <AdminSelect
                  options={privacyPolicyOptions}
                  value={form.watch("privacyPolicyId") ?? ""}
                  placeholder={
                    privacyPoliciesQuery.isLoading
                      ? "Loading policies…"
                      : "Select privacy policy"
                  }
                  isLoading={privacyPoliciesQuery.isLoading}
                  disabled={isSaving}
                  onChange={(event) =>
                    form.setValue("privacyPolicyId", event.target.value, { shouldDirty: true })
                  }
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormGrid className="admin-quotation-details-expiry-row">
              <FormField
                label="Quotation expiry date"
                error={form.formState.errors.expirationDate?.message}
              >
                <Input
                  type="date"
                  {...form.register("expirationDate")}
                  disabled={isSaving}
                />
              </FormField>
              <FormField
                className="admin-record-form-toggle-field"
                label="Show expiry on PDF"
              >
                <Controller
                  control={form.control}
                  name="includeExpirationDateInPdf"
                  render={({ field }) => (
                    <QuotationPdfExpiryVisibilityControl
                      includeOnPdf={field.value}
                      onChange={field.onChange}
                      disabled={isSaving}
                    />
                  )}
                />
              </FormField>
            </AdminRecordFormGrid>
            <AdminRecordFormGrid>
              <FormField label="Customer notes">
                <Textarea rows={2} {...form.register("customerNotes")} disabled={isSaving} />
              </FormField>
              <FormField label="Internal notes">
                <Textarea rows={2} {...form.register("internalNotes")} disabled={isSaving} />
              </FormField>
            </AdminRecordFormGrid>
          </div>
        </ProductFormSection>

        <ProductFormSection
          title="Products & pricing"
          actions={
            <Button
              type="button"
              size="sm"
              variant="primary"
              className="admin-enquiry-requirement-form-btn"
              disabled={isSaving}
              onClick={() => setShowAddProductForm((open) => !open)}
            >
              <HiOutlinePlus className="h-4 w-4" aria-hidden />
              Add product
            </Button>
          }
        >
          <QuotationItemsEditor
            fields={fields}
            append={append}
            remove={remove}
            replace={replace}
            update={update}
            linkedEnquiryId={selectedEnquiryId?.trim() || undefined}
            savedQuotation={savedQuotation ?? null}
            disabled={isSaving}
            rootArrayError={itemsRootError}
            showAddProductForm={showAddProductForm}
            onShowAddProductFormChange={setShowAddProductForm}
          />
        </ProductFormSection>

        <ProductFormSection title="Totals">
          <QuotationSummaryPanel summary={summarySource} isLoading={calculateLoading} />
        </ProductFormSection>

        <ProductFormSection title="Summary">
          <QuotationLegalSummaryPanel
            termsSnapshot={termsSummarySnapshot}
            privacySnapshot={privacySummarySnapshot}
            termsLoading={termsTemplatesQuery.isLoading}
            privacyLoading={privacyPoliciesQuery.isLoading}
          />
        </ProductFormSection>
      </div>
    </form>
  );
}