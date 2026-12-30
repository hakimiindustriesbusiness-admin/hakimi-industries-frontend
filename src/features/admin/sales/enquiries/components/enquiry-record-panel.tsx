"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordFormActions,
  AdminRecordEditLinkAction,
  useAdminRecordAfterSave,
} from "@/components/shared/admin-record-form-actions";
import { AdminRecordPage, AdminRecordPanel } from "@/components/shared/admin-record-page";
import {
  ENQUIRY_FORM_ID,
  EnquiryForm,
} from "@/features/admin/sales/enquiries/components/enquiry-form";
import { EnquiryViewContent } from "@/features/admin/sales/enquiries/components/enquiry-view-content";
import type { ProductRequirementSeedLabel } from "@/features/admin/sales/enquiries/components/enquiry-product-requirements-editor";
import {
  createEnquiryFormDefaults,
  type EnquiryFormValues,
} from "@/features/admin/sales/enquiries/schemas/enquiry.schema";
import { enquiriesService } from "@/features/admin/sales/enquiries/services/enquiries.service";
import {
  datetimeLocalInputToIso,
  isoToDatetimeLocalInputValue,
} from "@/features/admin/sales/enquiries/utils/enquiry-datetime.utils";
import { businessCategoriesService } from "@/features/admin/contact-management/business-categories/services/business-categories.service";
import { businessContactsService } from "@/features/admin/contact-management/business-contacts/services/business-contacts.service";
import { adminRoutes } from "@/config/admin-routes.config";
import {
  CLIENT_BUSINESS_CATEGORY_NAME,
  ENQUIRIES_MODULE_ID,
  ENQUIRIES_QUERY_KEY,
  ENQUIRY_DEFAULT_STATUS,
} from "@/lib/constants/enquiries.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ErrorState } from "@/components/ui/error-state";
import { Skeleton } from "@/components/ui/skeleton";
import { DEFAULT_PHONE_COUNTRY_CODE } from "@/lib/constants/phone-country-codes.constants";
import { combinePhone, parseStoredPhone } from "@/lib/utils/phone";
import type { AdminRecordMode } from "@/types/admin-record.types";
import type {
  CreateEnquiryPayload,
  EnquiryProductRequirementPayload,
  UpdateEnquiryPayload,
} from "@/features/admin/sales/enquiries/types/enquiry.types";

function listHref() {
  return adminRoutes.salesEnquiries;
}

function recordTitle(mode: AdminRecordMode): string {
  if (mode === "create") return "Create Enquiry";
  if (mode === "edit") return "Edit Enquiry";
  return "Enquiry";
}

function mapRequirements(values: EnquiryFormValues): EnquiryProductRequirementPayload[] {
  return values.productRequirements.map((row) => ({
    requirementType: row.requirementType,
    categoryId: row.categoryId || undefined,
    subcategoryId: row.subcategoryId || undefined,
    productId: row.productId || undefined,
    variantId: row.variantId || undefined,
    packagingId: row.packagingId || undefined,
    requestedQuantity:
      typeof row.requestedQuantity === "number" && !Number.isNaN(row.requestedQuantity)
        ? row.requestedQuantity
        : undefined,
    unit: row.unit || undefined,
    requirementDescription: row.requirementDescription || undefined,
  }));
}

function enquiryToFormValues(enquiry: Awaited<ReturnType<typeof enquiriesService.getById>>["data"]): EnquiryFormValues {
  const phone = parseStoredPhone(enquiry.phoneNumber ?? enquiry.client?.phoneNumber ?? "");
  return createEnquiryFormDefaults({
    clientMode: "existing",
    clientId: enquiry.clientId,
    clientName: enquiry.clientName ?? enquiry.client?.name ?? "",
    phoneCountryCode: DEFAULT_PHONE_COUNTRY_CODE,
    phoneNationalNumber: phone.nationalNumber,
    clientEmail: enquiry.email ?? enquiry.client?.email ?? "",
    enquiryDateTime: isoToDatetimeLocalInputValue(enquiry.enquiryDateTime),
    source: enquiry.source,
    enquiryStatus: enquiry.enquiryStatus,
    productRequirements:
      enquiry.productRequirements.length > 0
        ? enquiry.productRequirements.map((row) => ({
            requirementType: row.requirementType,
            categoryId: row.categoryId ?? "",
            subcategoryId: row.subcategoryId ?? "",
            productId: row.productId ?? "",
            variantId: row.variantId ?? "",
            packagingId: row.packagingId ?? "",
            requestedQuantity: row.requestedQuantity,
            unit: row.unit ?? "",
            requirementDescription: row.requirementDescription ?? "",
          }))
        : [],
    originalMessage: enquiry.originalMessage ?? "",
    internalNotes: "",
    attachments: [],
  });
}

interface EnquiryRecordPanelProps {
  mode: AdminRecordMode;
  enquiryId?: string;
}

export function EnquiryRecordPanel({ mode, enquiryId }: EnquiryRecordPanelProps) {
  const queryClient = useQueryClient();
  const { goTo } = useAdminRecordAfterSave();
  const { canCreate, canEdit, canView, isReady } = useAdminModuleAccess(ENQUIRIES_MODULE_ID);
  const [recoveredClientAfterEnquiryFail, setRecoveredClientAfterEnquiryFail] = useState<{
    contactId: string;
    name: string;
  } | null>(null);
  const [showEnquiryPartialFailureNotice, setShowEnquiryPartialFailureNotice] = useState(false);

  useEffect(() => {
    if (!showEnquiryPartialFailureNotice) return;
    const timer = window.setTimeout(() => setShowEnquiryPartialFailureNotice(false), 4000);
    return () => window.clearTimeout(timer);
  }, [showEnquiryPartialFailureNotice]);

  useEffect(() => {
    if (!recoveredClientAfterEnquiryFail?.contactId) return;
    void queryClient.invalidateQueries({
      queryKey: ["business-contacts", "enquiry-client-options"],
    });
  }, [recoveredClientAfterEnquiryFail?.contactId, queryClient]);

  const isCreate = mode === "create";
  const isView = mode === "view";
  const isEdit = mode === "edit";

  const clientCategoryQuery = useQuery({
    queryKey: ["business-categories", "client-category-id"],
    queryFn: () => businessCategoriesService.listActive(),
    enabled: !isView,
  });

  const clientCategoryId = useMemo(() => {
    const rows = clientCategoryQuery.data?.data ?? [];
    const match = rows.find(
      (row) => row.name.trim().toLowerCase() === CLIENT_BUSINESS_CATEGORY_NAME
    );
    return match?._id;
  }, [clientCategoryQuery.data?.data]);

  const enquiryQuery = useQuery({
    queryKey: [ENQUIRIES_QUERY_KEY, enquiryId],
    queryFn: () => enquiriesService.getById(enquiryId!),
    enabled: !isCreate && Boolean(enquiryId),
  });

  const enquiry = enquiryQuery.data?.data;

  const formInitialValues = useMemo(() => {
    if (isCreate) {
      return createEnquiryFormDefaults();
    }
    if (!enquiry) return undefined;
    return enquiryToFormValues(enquiry);
  }, [isCreate, enquiry]);

  const productRequirementSeedLabels = useMemo((): ProductRequirementSeedLabel[] | undefined => {
    if (!enquiry?.productRequirements?.length) return undefined;
    return enquiry.productRequirements.map((row) => ({
      category: row.category?.name,
      subcategory: row.subcategory?.name,
      product: row.product?.name ?? row.product?.code,
      variant: row.variant?.name ?? row.variant?.code,
      packaging: row.packaging?.label ?? row.packaging?.name ?? row.packaging?.code,
    }));
  }, [enquiry?.productRequirements]);

  const invalidateList = () => {
    void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY] });
    void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY, "statistics"] });
  };

  const resolveClientId = async (values: EnquiryFormValues): Promise<string> => {
    if (values.clientMode === "existing") {
      const id = values.clientId?.trim() || recoveredClientAfterEnquiryFail?.contactId;
      if (!id) throw new Error("Select a client.");
      return id;
    }
    if (recoveredClientAfterEnquiryFail?.contactId) {
      return recoveredClientAfterEnquiryFail.contactId;
    }
    if (!clientCategoryId) {
      throw new Error("Client business category is not configured.");
    }
    const created = await businessContactsService.create({
      name: values.clientName ?? "",
      phoneNumber: combinePhone(values.phoneCountryCode, values.phoneNationalNumber ?? ""),
      businessCategoryId: clientCategoryId,
      email: values.clientEmail || undefined,
      status: "active",
    });
    return created.data._id;
  };

  const createEnquiryMutation = useMutation({
    mutationFn: async (values: EnquiryFormValues) => {
      let clientId = "";
      try {
        clientId = await resolveClientId(values);
      } catch (error) {
        if (error instanceof Error) throw error;
        throw new Error("Unable to resolve client.");
      }

      const payload: CreateEnquiryPayload = {
        clientId,
        enquiryDateTime: datetimeLocalInputToIso(values.enquiryDateTime ?? ""),
        source: values.source,
        enquiryStatus: ENQUIRY_DEFAULT_STATUS,
        productRequirements: mapRequirements(values),
        originalMessage: values.originalMessage || undefined,
        internalNotes: values.internalNotes || undefined,
        attachments: values.attachments?.map((file) => ({
          key: file.key,
          url: file.url,
          fileName: file.fileName,
          mimeType: file.mimeType,
          fileSize: file.fileSize,
        })),
      };

      try {
        return await enquiriesService.create(payload);
      } catch (error) {
        if (values.clientMode === "new" && clientId) {
          setRecoveredClientAfterEnquiryFail({
            contactId: clientId,
            name: values.clientName ?? "Client",
          });
          setShowEnquiryPartialFailureNotice(true);
        }
        throw error;
      }
    },
    onSuccess: (response) => {
      setRecoveredClientAfterEnquiryFail(null);
      setShowEnquiryPartialFailureNotice(false);
      invalidateList();
      const number = response.data.enquiryNumber;
      toastSuccess(number ? `Enquiry ${number} created.` : "Enquiry created.");
      goTo(adminRoutes.salesEnquiryView(response.data._id));
    },
    onError: (error) => showApiErrorToast(error, "Unable to create enquiry."),
  });

  const updateEnquiryMutation = useMutation({
    mutationFn: async (values: EnquiryFormValues) => {
      if (!enquiryId) throw new Error("Missing enquiry id.");
      const clientId = await resolveClientId(values);
      const payload: UpdateEnquiryPayload = {
        clientId,
        enquiryDateTime: datetimeLocalInputToIso(values.enquiryDateTime ?? ""),
        source: values.source,
        enquiryStatus: values.enquiryStatus ?? enquiry?.enquiryStatus ?? ENQUIRY_DEFAULT_STATUS,
        productRequirements: mapRequirements(values),
        originalMessage: values.originalMessage || undefined,
      };
      return enquiriesService.update(enquiryId, payload);
    },
    onSuccess: () => {
      invalidateList();
      if (enquiryId) {
        void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY, enquiryId] });
      }
      toastSuccess("Enquiry updated.");
      if (enquiryId) {
        goTo(adminRoutes.salesEnquiryView(enquiryId));
      }
    },
    onError: (error) => showApiErrorToast(error, "Unable to update enquiry."),
  });

  const loadError =
    enquiryQuery.error instanceof ApiError
      ? enquiryQuery.error.message
      : enquiryQuery.isError
        ? "Unable to load enquiry."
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
    : enquiryId
      ? adminRoutes.salesEnquiryView(enquiryId)
      : listHref();

  const headerActions =
    isView && enquiryId && canEdit ? (
      <AdminRecordEditLinkAction
        href={adminRoutes.salesEnquiryEdit(enquiryId)}
        label="Edit enquiry"
      />
    ) : undefined;

  if (!isCreate && enquiryQuery.isLoading) {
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

  if (isView && enquiry && enquiryId) {
    return (
      <AdminRecordPage
        title={enquiry.enquiryNumber || recordTitle(mode)}
        description={enquiry.clientName ?? enquiry.client?.name}
        backHref={listHref()}
        actions={headerActions}
      >
        <EnquiryViewContent enquiryId={enquiryId} enquiry={enquiry} canAddNote={canEdit} />
      </AdminRecordPage>
    );
  }

  const isSaving = createEnquiryMutation.isPending || updateEnquiryMutation.isPending;

  const handleSubmit = (values: EnquiryFormValues) => {
    if (isCreate) {
      createEnquiryMutation.mutate(values);
    } else {
      updateEnquiryMutation.mutate(values);
    }
  };

  return (
    <AdminRecordPage
      title={recordTitle(mode)}
      description={
        !isCreate && enquiry?.enquiryNumber ? `Number ${enquiry.enquiryNumber}` : undefined
      }
      backHref={listHref()}
    >
      {showEnquiryPartialFailureNotice && recoveredClientAfterEnquiryFail ? (
        <div className="admin-enquiry-partial-failure-notice" role="status">
          Client <strong>{recoveredClientAfterEnquiryFail.name}</strong> was created, but saving the
          enquiry failed. Switched to <strong>Existing</strong> with that client — your products and
          other fields are unchanged. Submit again after checking source and products.
        </div>
      ) : null}
      {!clientCategoryId && clientCategoryQuery.isSuccess ? (
        <ErrorState
          className="mb-4"
          title="Client category missing"
          message={`No active business category named "${CLIENT_BUSINESS_CATEGORY_NAME}" was found. Client lookup and new client creation require this category.`}
        />
      ) : null}
      <AdminRecordPanel>
        <EnquiryForm
          key={enquiryId ?? "create"}
          mode={isCreate ? "create" : "edit"}
          clientCategoryId={clientCategoryId}
          initialValues={formInitialValues}
          recoverExistingClientId={recoveredClientAfterEnquiryFail?.contactId}
          productRequirementSeedLabels={productRequirementSeedLabels}
          onSubmit={handleSubmit}
          isSaving={isSaving}
        />
        <AdminRecordFormActions
          formId={ENQUIRY_FORM_ID}
          cancelHref={cancelHref}
          submitLabel={isCreate ? "Create enquiry" : "Save changes"}
          isLoading={isSaving}
          submitDisabled={!clientCategoryId && isCreate}
        />
      </AdminRecordPanel>
    </AdminRecordPage>
  );
}