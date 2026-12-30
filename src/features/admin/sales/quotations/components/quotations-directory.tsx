"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineDocumentArrowDown,
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import {
  AdminConfirmMessage,
  AdminConfirmModal,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import { QuotationStatisticsCards } from "@/features/admin/sales/quotations/components/quotation-statistics-cards";
import { quotationsTableColumns } from "@/features/admin/sales/quotations/quotations.table-columns";
import { quotationsService } from "@/features/admin/sales/quotations/services/quotations.service";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  QUOTATIONS_MODULE_ID,
  QUOTATIONS_PER_PAGE_OPTIONS,
  QUOTATIONS_QUERY_KEY,
  QUOTATION_STATUS_OPTIONS,
  type QuotationStatusValue,
} from "@/lib/constants/quotations.constants";
import { DEFAULT_PAGE, DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { useAdminModuleAccess } from "@/hooks/use-admin-module-access";
import { ErrorState } from "@/components/ui/error-state";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import type { PaginationMeta } from "@/types/api.types";
import type { AdminTableActionCount } from "@/components/shared/admin-table-actions";

type FilterAll = "all";
const ALL: FilterAll = "all";

const PER_PAGE_OPTIONS = QUOTATIONS_PER_PAGE_OPTIONS.map((value) => ({
  value: String(value),
  label: `${value} per page`,
}));

const STATUS_FILTER_OPTIONS = [
  { value: ALL, label: "All statuses" },
  ...QUOTATION_STATUS_OPTIONS,
];

export function QuotationsDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    QUOTATIONS_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search } = useAdminListFilters();

  const [perPage, setPerPage] = useState(DEFAULT_PER_PAGE);
  const [draftPerPage, setDraftPerPage] = useState(String(DEFAULT_PER_PAGE));
  const [statusFilter, setStatusFilter] = useState<string>(ALL);
  const [draftStatusFilter, setDraftStatusFilter] = useState<string>(ALL);
  const [quotationNumber, setQuotationNumber] = useState("");
  const [draftQuotationNumber, setDraftQuotationNumber] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [draftCustomerName, setDraftCustomerName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [draftPhoneNumber, setDraftPhoneNumber] = useState("");
  const [clientId, setClientId] = useState("");
  const [draftClientId, setDraftClientId] = useState("");
  const [enquiryId, setEnquiryId] = useState("");
  const [draftEnquiryId, setDraftEnquiryId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [draftDateFrom, setDraftDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [draftDateTo, setDraftDateTo] = useState("");

  const [deleteRow, setDeleteRow] = useState<Quotation | null>(null);

  const tableColumns = useMemo(() => quotationsTableColumns(), []);

  const extraActiveFilterCount = useMemo(() => {
    let count = 0;
    if (statusFilter !== ALL) count += 1;
    if (quotationNumber) count += 1;
    if (customerName) count += 1;
    if (phoneNumber) count += 1;
    if (clientId) count += 1;
    if (enquiryId) count += 1;
    if (dateFrom) count += 1;
    if (dateTo) count += 1;
    if (perPage !== DEFAULT_PER_PAGE) count += 1;
    return count;
  }, [
    statusFilter,
    quotationNumber,
    customerName,
    phoneNumber,
    clientId,
    enquiryId,
    dateFrom,
    dateTo,
    perPage,
  ]);

  const statisticsQuery = useQuery({
    queryKey: [QUOTATIONS_QUERY_KEY, "statistics"],
    queryFn: () => quotationsService.getStatistics(),
    enabled: canView,
  });

  const listQuery = useQuery({
    queryKey: [
      QUOTATIONS_QUERY_KEY,
      page,
      perPage,
      search,
      statusFilter,
      quotationNumber,
      customerName,
      phoneNumber,
      clientId,
      enquiryId,
      dateFrom,
      dateTo,
    ],
    queryFn: () =>
      quotationsService.list({
        page,
        perPage,
        search: search || undefined,
        quotationNumber: quotationNumber || undefined,
        customerName: customerName || undefined,
        phoneNumber: phoneNumber || undefined,
        clientId: clientId || undefined,
        enquiryId: enquiryId || undefined,
        status:
          statusFilter === ALL ? undefined : (statusFilter as QuotationStatusValue),
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sort: "quotationDate",
        order: "desc",
      }),
    enabled: canView,
  });

  const deleteMutation = useMutation({
    mutationFn: (quotationId: string) => quotationsService.remove(quotationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY] });
      setDeleteRow(null);
      toastSuccess("Quotation deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete quotation."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load quotations."
        : null;

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  const actionCount = (1 + (canEdit ? 1 : 0) + (canDelete ? 1 : 0)) as AdminTableActionCount;

  if (isReady && !canView) {
    return (
      <div className="admin-list-page">
        <ErrorState
          title="Access restricted"
          message="You do not have permission to view quotations."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="Quotations"
      create={
        canCreate
          ? {
              label: "Create Quotation",
              onClick: () => router.push(adminRoutes.salesQuotationNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search quotation number, customer, or phone",
        value: searchInput,
        onChange: setSearchInput,
        showStatusFilter: false,
        filterExtension: (
          <>
            <FormField label="Quotation number">
              <Input
                value={draftQuotationNumber}
                onChange={(event) => setDraftQuotationNumber(event.target.value)}
                placeholder="HK-QUO-..."
              />
            </FormField>
            <FormField label="Customer name">
              <Input
                value={draftCustomerName}
                onChange={(event) => setDraftCustomerName(event.target.value)}
              />
            </FormField>
            <FormField label="Phone number">
              <Input
                value={draftPhoneNumber}
                onChange={(event) => setDraftPhoneNumber(event.target.value)}
              />
            </FormField>
            <FormField label="Client ID">
              <Input
                value={draftClientId}
                onChange={(event) => setDraftClientId(event.target.value)}
              />
            </FormField>
            <FormField label="Enquiry ID">
              <Input
                value={draftEnquiryId}
                onChange={(event) => setDraftEnquiryId(event.target.value)}
              />
            </FormField>
            <AdminModalFilterSelect
              label="Status"
              value={draftStatusFilter}
              options={STATUS_FILTER_OPTIONS}
              onChange={setDraftStatusFilter}
            />
            <FormField label="Date from">
              <Input
                type="date"
                value={draftDateFrom}
                onChange={(event) => setDraftDateFrom(event.target.value)}
              />
            </FormField>
            <FormField label="Date to">
              <Input
                type="date"
                value={draftDateTo}
                onChange={(event) => setDraftDateTo(event.target.value)}
              />
            </FormField>
            <AdminModalFilterSelect
              label="Page size"
              value={draftPerPage}
              options={PER_PAGE_OPTIONS}
              onChange={setDraftPerPage}
            />
          </>
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftStatusFilter(statusFilter);
          setDraftQuotationNumber(quotationNumber);
          setDraftCustomerName(customerName);
          setDraftPhoneNumber(phoneNumber);
          setDraftClientId(clientId);
          setDraftEnquiryId(enquiryId);
          setDraftDateFrom(dateFrom);
          setDraftDateTo(dateTo);
          setDraftPerPage(String(perPage));
        },
        onAfterFilterApply: () => {
          setStatusFilter(draftStatusFilter);
          setQuotationNumber(draftQuotationNumber.trim());
          setCustomerName(draftCustomerName.trim());
          setPhoneNumber(draftPhoneNumber.trim());
          setClientId(draftClientId.trim());
          setEnquiryId(draftEnquiryId.trim());
          setDateFrom(draftDateFrom);
          setDateTo(draftDateTo);
          const nextPerPage = Number(draftPerPage);
          if (
            QUOTATIONS_PER_PAGE_OPTIONS.includes(
              nextPerPage as (typeof QUOTATIONS_PER_PAGE_OPTIONS)[number]
            )
          ) {
            setPerPage(nextPerPage);
          }
          setPage(DEFAULT_PAGE);
        },
        onFilterReset: () => {
          setStatusFilter(ALL);
          setDraftStatusFilter(ALL);
          setQuotationNumber("");
          setDraftQuotationNumber("");
          setCustomerName("");
          setDraftCustomerName("");
          setPhoneNumber("");
          setDraftPhoneNumber("");
          setClientId("");
          setDraftClientId("");
          setEnquiryId("");
          setDraftEnquiryId("");
          setDateFrom("");
          setDraftDateFrom("");
          setDateTo("");
          setDraftDateTo("");
          setPerPage(DEFAULT_PER_PAGE);
          setDraftPerPage(String(DEFAULT_PER_PAGE));
          setPage(DEFAULT_PAGE);
        },
      }}
      notices={
        <QuotationStatisticsCards
          statistics={statisticsQuery.data?.data}
          isLoading={statisticsQuery.isLoading}
          className="admin-quotation-stats--listing"
        />
      }
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No quotations match your filters" : "No quotations yet",
        description: isSearchEmpty
          ? "Try different search terms or clear filters."
          : "Create a quotation for a client to get started.",
        showCreateAction: canCreate,
      }}
      pagination={pagination}
      onPageChange={setPage}
      dialogs={
        <AdminConfirmModal
          open={!!deleteRow}
          onOpenChange={(open) => !open && setDeleteRow(null)}
          title="Delete quotation?"
          headerIcon={<HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
          onCancel={() => setDeleteRow(null)}
          onConfirm={() => deleteRow && deleteMutation.mutate(deleteRow._id)}
          confirmLabel="Delete"
          confirmVariant="danger"
          isLoading={deleteMutation.isPending}
        >
          {deleteRow ? (
            <AdminConfirmMessage
              lead={
                <>
                  Quotation{" "}
                  <span className="admin-modal-confirm-message-action">
                    {deleteRow.quotationNumber}
                  </span>{" "}
                  will be removed from active listings.
                </>
              }
            />
          ) : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--quotations"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
          <>
            <AdminTableIconButton
              label="View quotation"
              onClick={() => router.push(adminRoutes.salesQuotationView(row._id))}
            >
              <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
            </AdminTableIconButton>
            {canEdit && row.status === "draft" ? (
              <AdminTableIconButton
                label="Edit quotation"
                onClick={() => router.push(adminRoutes.salesQuotationEdit(row._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            ) : null}
            {canEdit && row.pdf.status === "generated" ? (
              <AdminTableIconButton
                label="Download PDF"
                onClick={() => router.push(adminRoutes.salesQuotationView(row._id))}
              >
                <HiOutlineDocumentArrowDown className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            ) : null}
            {canDelete && row.status === "draft" ? (
              <AdminTableIconButton
                label="Delete quotation"
                tone="danger"
                onClick={() => setDeleteRow(row)}
              >
                <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            ) : null}
          </>
          ),
        }}
      />
    </AdminResourceList>
  );
}