"use client";

import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordFormActions,
  AdminRecordEditLinkAction,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { AdminRecordPage, AdminRecordPanel } from "@/components/shared/admin-record-page";
import {
  QUOTATION_FORM_ID,
  QuotationForm,
} from "@/features/admin/sales/quotations/components/quotation-form";
import { QuotationViewContent } from "@/features/admin/sales/quotations/components/quotation-view-content";
import {
  createQuotationFormDefaults,
  mapFormToCreatePayload,
  mapFormToUpdatePayload,
  type QuotationFormValues,
} from "@/features/admin/sales/quotations/schemas/quotation-form.schema";
import { quotationsService } from "@/features/admin/sales/quotations/services/quotations.service";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import { adminRoutes } from "@/config/admin-routes.config";
import { companyContentsService } from "@/features/admin/company-content/services/company-contents.service";
import { COMPANY_CONTENTS_QUERY_KEY } from "@/lib/constants/company-contents.constants";
import { QUOTATIONS_MODULE_ID, QUOTATIONS_QUERY_KEY } from "@/lib/constants/quotations.constants";
import { indianStateByCode } from "@/lib/constants/indian-states.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import type { AdminRecordMode } from "@/types/admin-record.types";
import { quotationCustomerName } from "@/features/admin/sales/quotations/utils/quotation.mapper";
import { quotationExpirationDateInputValue } from "@/features/admin/sales/quotations/utils/quotation-expiration.utils";

function listHref() {
  return adminRoutes.salesQuotations;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create quotation";
  if (mode === "edit") return "Edit quotation";
  return "Quotation";
}

function quotationToFormValues(quotation: Quotation): QuotationFormValues {
  return createQuotationFormDefaults({
    clientId: quotation.clientId,
    enquiryId: quotation.enquiryId ?? "",
    currency: quotation.currency === "USD" ? "USD" : "INR",
    placeOfSupplyStateCode: quotation.placeOfSupplyStateCode,
    gstin: quotation.clientSnapshot.gstin ?? "",
    termsTemplateId: quotation.termsAndConditions?.templateId ?? "",
    privacyPolicyId: quotation.privacyPolicy?.templateId ?? "",
    customerNotes: quotation.customerNotes ?? "",
    internalNotes: quotation.internalNotes ?? "",
    expirationDate: quotationExpirationDateInputValue(quotation.expirationDate),
    includeExpirationDateInPdf: quotation.includeExpirationDateInPdf,
    items: quotation.items.map((row) => ({
      itemType: row.itemType,
      categoryId: row.categoryId ?? "",
      subcategoryId: row.subcategoryId ?? "",
      productId: row.productId ?? "",
      variantId: row.variantId ?? "",
      packagingId: row.packagingId ?? "",
      productName: row.productName,
      description: row.description ?? "",
      quantity: row.quantity,
      unit: row.unit,
      unitPrice: row.unitPrice,
      discountType: row.discountType ?? "none",
      discountValue: row.discountValue,
      priceIncludesGst: row.priceIncludesGst,
      hsnCode: row.hsnCode ?? "",
      gstApplicable: row.gstApplicable,
      gstType: row.gstType ?? "percentage",
      gstValue: row.gstValue,
    })),
  });
}

interface QuotationRecordPanelProps {
  mode: AdminRecordMode;
  quotationId?: string;
}

export function QuotationRecordPanel({ mode, quotationId }: QuotationRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const { canCreate, canEdit, canView, isReady } = useAdminModuleAccess(QUOTATIONS_MODULE_ID);

  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const quotationQuery = useQuery({
    queryKey: [QUOTATIONS_QUERY_KEY, quotationId],
    queryFn: () => quotationsService.getById(quotationId!),
    enabled: !isCreate && Boolean(quotationId),
  });

  const quotation = quotationQuery.data?.data;

  const termsTemplatesQuery = useQuery({
    queryKey: [COMPANY_CONTENTS_QUERY_KEY, "quotation-templates"],
    queryFn: () => companyContentsService.listTermsTemplates("quotation"),
  });

  const termsTemplates = termsTemplatesQuery.data?.data ?? [];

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

  const privacyPolicies = privacyPoliciesQuery.data?.data ?? [];

  const formInitialValues = useMemo(() => {
    if (isCreate) return createQuotationFormDefaults();
    if (!quotation) return undefined;
    return quotationToFormValues(quotation);
  }, [isCreate, quotation]);

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY] });
    void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY, "statistics"] });
  };

  const resolvePlaceOfSupplyState = (stateCode: string) =>
    indianStateByCode(stateCode)?.stateName ?? stateCode;

  const createMutation = useMutation({
    mutationFn: (values: QuotationFormValues) => {
      const payload = mapFormToCreatePayload(
        values,
        resolvePlaceOfSupplyState(values.placeOfSupplyStateCode),
        termsTemplates,
        privacyPolicies
      );
      return quotationsService.create(payload);
    },
    onSuccess: (response) => {
      invalidateList();
      const number = response.data.quotationNumber;
      toastSuccess(number ? `Quotation ${number} created.` : "Quotation created.");
      goTo(adminRoutes.salesQuotationView(response.data._id));
    },
    onError: (error) => showApiErrorToast(error, "Unable to create quotation."),
  });

  const updateMutation = useMutation({
    mutationFn: (values: QuotationFormValues) => {
      if (!quotationId) throw new Error("Missing quotation id.");
      const payload = mapFormToUpdatePayload(
        values,
        resolvePlaceOfSupplyState(values.placeOfSupplyStateCode),
        termsTemplates,
        privacyPolicies
      );
      return quotationsService.update(quotationId, payload);
    },
    onSuccess: () => {
      invalidateList();
      if (quotationId) {
        void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY, quotationId] });
      }
      toastSuccess("Quotation updated.");
      if (quotationId) goTo(adminRoutes.salesQuotationView(quotationId));
    },
    onError: (error) => showApiErrorToast(error, "Unable to update quotation."),
  });

  const loadError =
    quotationQuery.error instanceof ApiError
      ? quotationQuery.error.message
      : quotationQuery.isError
        ? "Unable to load quotation."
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

  if (quotation && isEdit && quotation.status !== "draft") {
    return (
      <AdminRecordPage title={recordTitle(mode)} backHref={listHref()}>
        <ErrorState
          title="Not editable"
          message="Only draft quotations can be edited."
        />
      </AdminRecordPage>
    );
  }

  const cancelHref = isCreate
    ? listHref()
    : quotationId
      ? adminRoutes.salesQuotationView(quotationId)
      : listHref();

  const headerActions =
    isView && quotationId && canEdit && quotation?.status === "draft" ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.salesQuotationEdit(quotationId)}
        label="Edit quotation"
      />
    ) : undefined;

  if (!isCreate && quotationQuery.isLoading) {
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

  if (isView && quotation && quotationId) {
    return (
      <AdminRecordPage
        title={quotation.quotationNumber || recordTitle(mode)}
        description={quotationCustomerName(quotation)}
        backHref={listHref()}
        actions={headerActions}
      >
        <QuotationViewContent
          quotationId={quotationId}
          quotation={quotation}
          canManage={canEdit}
        />
      </AdminRecordPage>
    );
  }

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      description={
        !isCreate && quotation?.quotationNumber ? `Number ${quotation.quotationNumber}` : undefined
      }
      backHref={listHref()}
    >
      <AdminRecordPanel>
        <QuotationForm
          key={quotationId ?? "create"}
          mode={isCreate ? "create" : "edit"}
          initialValues={formInitialValues}
          quotationId={quotationId}
          savedQuotation={quotation ?? null}
          onSubmit={(values) => {
            if (isCreate) createMutation.mutate(values);
            else updateMutation.mutate(values);
          }}
          isSaving={isSaving}
        />
        <AdminRecordFormActions
          formId={QUOTATION_FORM_ID}
          cancelHref={cancelHref}
          submitLabel={isCreate ? "Create quotation" : "Save changes"}
          isLoading={isSaving}
        />
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}