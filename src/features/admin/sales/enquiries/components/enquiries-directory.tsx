"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineDocumentText,
  HiOutlineEye,
  HiOutlineShoppingCart,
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
import { EnquiryPurchaseStatusModal } from "@/features/admin/sales/enquiries/components/enquiry-purchase-status-modal";
import { EnquiryStatisticsCards } from "@/features/admin/sales/enquiries/components/enquiry-statistics-cards";
import { enquiriesTableColumns } from "@/features/admin/sales/enquiries/enquiries.table-columns";
import { enquiriesService } from "@/features/admin/sales/enquiries/services/enquiries.service";
import type { Enquiry } from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  ENQUIRIES_MODULE_ID,
  ENQUIRIES_PER_PAGE_OPTIONS,
  ENQUIRIES_QUERY_KEY,
  ENQUIRY_PURCHASE_STATUS_OPTIONS,
  ENQUIRY_SOURCE_OPTIONS,
  ENQUIRY_STATUS_OPTIONS,
  type EnquiryPurchaseStatusValue,
  type EnquirySourceValue,
  type EnquiryStatusValue,
} from "@/lib/constants/enquiries.constants";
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

const PER_PAGE_FILTER_OPTIONS = ENQUIRIES_PER_PAGE_OPTIONS.map((value) => ({
  value: String(value),
  label: `${value} per page`,
}));

const SOURCE_FILTER_OPTIONS = [{ value: ALL, label: "All sources" }, ...ENQUIRY_SOURCE_OPTIONS];
const STATUS_FILTER_OPTIONS = [{ value: ALL, label: "All enquiry statuses" }, ...ENQUIRY_STATUS_OPTIONS];
const PURCHASE_FILTER_OPTIONS = [
  { value: ALL, label: "All purchase statuses" },
  ...ENQUIRY_PURCHASE_STATUS_OPTIONS,
];

export function EnquiriesDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { canView, canCreate, canEdit, canDelete, isReady } = useAdminModuleAccess(
    ENQUIRIES_MODULE_ID
  );
  const { page, setPage, searchInput, setSearchInput, search } = useAdminListFilters();

  const [perPage, setPerPage] = useState<number>(DEFAULT_PER_PAGE);
  const [draftPerPage, setDraftPerPage] = useState(String(DEFAULT_PER_PAGE));
  const [sourceFilter, setSourceFilter] = useState<string>(ALL);
  const [draftSourceFilter, setDraftSourceFilter] = useState<string>(ALL);
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>(ALL);
  const [draftEnquiryStatusFilter, setDraftEnquiryStatusFilter] = useState<string>(ALL);
  const [purchaseFilter, setPurchaseFilter] = useState<string>(ALL);
  const [draftPurchaseFilter, setDraftPurchaseFilter] = useState<string>(ALL);
  const [dateFrom, setDateFrom] = useState("");
  const [draftDateFrom, setDraftDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [draftDateTo, setDraftDateTo] = useState("");

  const [deleteRow, setDeleteRow] = useState<Enquiry | null>(null);
  const [purchaseRow, setPurchaseRow] = useState<Enquiry | null>(null);

  const tableColumns = useMemo(() => enquiriesTableColumns(), []);

  const extraActiveFilterCount = useMemo(() => {
    let count = 0;
    if (sourceFilter !== ALL) count += 1;
    if (enquiryStatusFilter !== ALL) count += 1;
    if (purchaseFilter !== ALL) count += 1;
    if (dateFrom) count += 1;
    if (dateTo) count += 1;
    if (perPage !== DEFAULT_PER_PAGE) count += 1;
    return count;
  }, [sourceFilter, enquiryStatusFilter, purchaseFilter, dateFrom, dateTo, perPage]);

  const statisticsQuery = useQuery({
    queryKey: [ENQUIRIES_QUERY_KEY, "statistics"],
    queryFn: () => enquiriesService.getStatistics(),
    enabled: canView,
  });

  const listQuery = useQuery({
    queryKey: [
      ENQUIRIES_QUERY_KEY,
      page,
      perPage,
      search,
      sourceFilter,
      enquiryStatusFilter,
      purchaseFilter,
      dateFrom,
      dateTo,
    ],
    queryFn: () =>
      enquiriesService.list({
        page,
        perPage,
        search: search || undefined,
        source: sourceFilter === ALL ? undefined : (sourceFilter as EnquirySourceValue),
        enquiryStatus:
          enquiryStatusFilter === ALL
            ? undefined
            : (enquiryStatusFilter as EnquiryStatusValue),
        purchaseStatus:
          purchaseFilter === ALL
            ? undefined
            : (purchaseFilter as EnquiryPurchaseStatusValue),
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
        sort: "createdAt",
        order: "desc",
      }),
    enabled: canView,
  });

  const deleteMutation = useMutation({
    mutationFn: (enquiryId: string) => enquiriesService.remove(enquiryId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY] });
      setDeleteRow(null);
      toastSuccess("Enquiry deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete enquiry."),
  });

  const purchaseMutation = useMutation({
    mutationFn: ({
      enquiryId,
      purchaseStatus,
    }: {
      enquiryId: string;
      purchaseStatus: EnquiryPurchaseStatusValue;
    }) => enquiriesService.setPurchaseStatus(enquiryId, purchaseStatus),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY] });
      void queryClient.invalidateQueries({ queryKey: [ENQUIRIES_QUERY_KEY, "statistics"] });
      setPurchaseRow(null);
      toastSuccess("Purchase status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update purchase status."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load enquiries."
        : null;

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  const actionCount = (1 +
    1 +
    (canEdit ? 1 : 0) +
    (canDelete ? 1 : 0)) as AdminTableActionCount;

  if (isReady && !canView) {
    return (
      <div className="admin-list-page">
        <ErrorState
          title="Access restricted"
          message="You do not have permission to view enquiries."
        />
      </div>
    );
  }

  return (
    <AdminResourceList
      title="Enquiries"
      create={
        canCreate
          ? {
              label: "Create enquiry",
              onClick: () => router.push(adminRoutes.salesEnquiryNew),
            }
          : undefined
      }
      search={{
        placeholder: "Search by number, client, or phone",
        value: searchInput,
        onChange: setSearchInput,
        showStatusFilter: false,
        filterExtension: (
          <>
            <AdminModalFilterSelect
              label="Source"
              value={draftSourceFilter}
              options={SOURCE_FILTER_OPTIONS}
              onChange={setDraftSourceFilter}
            />
            <AdminModalFilterSelect
              label="Enquiry status"
              value={draftEnquiryStatusFilter}
              options={STATUS_FILTER_OPTIONS}
              onChange={setDraftEnquiryStatusFilter}
            />
            <AdminModalFilterSelect
              label="Purchase status"
              value={draftPurchaseFilter}
              options={PURCHASE_FILTER_OPTIONS}
              onChange={setDraftPurchaseFilter}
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
              options={PER_PAGE_FILTER_OPTIONS}
              onChange={setDraftPerPage}
            />
          </>
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftSourceFilter(sourceFilter);
          setDraftEnquiryStatusFilter(enquiryStatusFilter);
          setDraftPurchaseFilter(purchaseFilter);
          setDraftDateFrom(dateFrom);
          setDraftDateTo(dateTo);
          setDraftPerPage(String(perPage));
        },
        onAfterFilterApply: () => {
          setSourceFilter(draftSourceFilter);
          setEnquiryStatusFilter(draftEnquiryStatusFilter);
          setPurchaseFilter(draftPurchaseFilter);
          setDateFrom(draftDateFrom);
          setDateTo(draftDateTo);
          const nextPerPage = Number(draftPerPage);
          if (
            ENQUIRIES_PER_PAGE_OPTIONS.includes(
              nextPerPage as (typeof ENQUIRIES_PER_PAGE_OPTIONS)[number]
            )
          ) {
            setPerPage(nextPerPage);
          }
          setPage(DEFAULT_PAGE);
        },
        onFilterReset: () => {
          setSourceFilter(ALL);
          setDraftSourceFilter(ALL);
          setEnquiryStatusFilter(ALL);
          setDraftEnquiryStatusFilter(ALL);
          setPurchaseFilter(ALL);
          setDraftPurchaseFilter(ALL);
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
        <EnquiryStatisticsCards
          statistics={statisticsQuery.data?.data}
          isLoading={statisticsQuery.isLoading}
          className="admin-enquiry-stats-panel--listing"
        />
      }
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No enquiries match your search" : "No enquiries yet",
        description: isSearchEmpty
          ? "Try another keyword or adjust filters."
          : "Create an enquiry to track a client request.",
        showCreateAction: canCreate,
      }}
      pagination={pagination}
      onPageChange={setPage}
      dialogs={
        <>
          <AdminConfirmModal
            open={!!deleteRow}
            onOpenChange={(open) => !open && setDeleteRow(null)}
            title="Delete enquiry?"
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
                    Enquiry{" "}
                    <span className="admin-modal-confirm-message-action">
                      {deleteRow.enquiryNumber}
                    </span>{" "}
                    will be removed. This cannot be undone from the dashboard.
                  </>
                }
              />
            ) : null}
          </AdminConfirmModal>
          <EnquiryPurchaseStatusModal
            open={!!purchaseRow}
            onOpenChange={(open) => !open && setPurchaseRow(null)}
            enquiryLabel={purchaseRow?.enquiryNumber}
            currentStatus={purchaseRow?.purchaseStatus}
            isLoading={purchaseMutation.isPending}
            onConfirm={(status) => {
              if (purchaseRow) {
                purchaseMutation.mutate({ enquiryId: purchaseRow._id, purchaseStatus: status });
              }
            }}
          />
        </>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--enquiries"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View enquiry"
                onClick={() => router.push(adminRoutes.salesEnquiryView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Quotation"
                onClick={(event) => {
                  event.preventDefault();
                }}
              >
                <HiOutlineDocumentText className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              {canEdit ? (
                <AdminTableIconButton
                  label="Update purchase status"
                  onClick={() => setPurchaseRow(row)}
                >
                  <HiOutlineShoppingCart className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                </AdminTableIconButton>
              ) : null}
              {canDelete ? (
                <AdminTableIconButton
                  label="Delete enquiry"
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