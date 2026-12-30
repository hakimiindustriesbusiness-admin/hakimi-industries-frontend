"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  HiOutlineEye,
  HiOutlinePencilSquare,
  HiOutlinePower,
  HiOutlineTrash,
  HiOutlineXMark,
} from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminTable, adminDefaultTimestamps } from "@/components/shared/admin-table";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { productPackagingTableColumns } from "@/features/admin/sales/product-packaging/product-packaging.table-columns";
import { DEFAULT_PER_PAGE } from "@/lib/constants/api.constants";
import { AdminResourceList } from "@/components/shared/admin-list-resource";
import { useAdminListFilters } from "@/hooks/use-admin-list-filters";
import { AdminConfirmMessage, AdminConfirmModal, AdminModalFilterSelect } from "@/components/shared/admin-modal";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import {
  PACKAGING_TYPE_OPTIONS,
  PACKAGING_UNIT_OPTIONS,
} from "@/lib/constants/product-packaging.constants";
import type { PaginationMeta } from "@/types/api.types";
import { productPackagingService } from "@/features/admin/sales/product-packaging/services/product-packaging.service";
import type { ProductPackaging } from "@/features/admin/sales/product-packaging/types/product-packaging.types";

type ConfirmAction = "deactivate" | "activate" | "delete";

type FilterAll = "all";

const ALL: FilterAll = "all";

export function ProductPackagingDirectory() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { page, setPage, searchInput, setSearchInput, search, statusFilter, setStatusFilter } =
    useAdminListFilters();

  const [packagingTypeFilter, setPackagingTypeFilter] = useState<string>(ALL);
  const [draftPackagingTypeFilter, setDraftPackagingTypeFilter] = useState<string>(ALL);
  const [unitFilter, setUnitFilter] = useState<string>(ALL);
  const [draftUnitFilter, setDraftUnitFilter] = useState<string>(ALL);

  const [confirmRow, setConfirmRow] = useState<{
    row: ProductPackaging;
    action: ConfirmAction;
  } | null>(null);

  const tableColumns = useMemo(() => productPackagingTableColumns(), []);

  const packagingTypeFilterOptions = useMemo(
    () => [{ value: ALL, label: "All types" }, ...PACKAGING_TYPE_OPTIONS],
    []
  );

  const unitFilterOptions = useMemo(
    () => [{ value: ALL, label: "All units" }, ...PACKAGING_UNIT_OPTIONS],
    []
  );

  const extraActiveFilterCount = useMemo(() => {
    let count = 0;
    if (packagingTypeFilter !== ALL) count += 1;
    if (unitFilter !== ALL) count += 1;
    return count;
  }, [packagingTypeFilter, unitFilter]);

  const listQuery = useQuery({
    queryKey: [
      "product-packaging",
      page,
      search,
      statusFilter,
      packagingTypeFilter,
      unitFilter,
    ],
    queryFn: () =>
      productPackagingService.list({
        page,
        perPage: DEFAULT_PER_PAGE,
        search: search || undefined,
        packagingType: packagingTypeFilter === ALL ? undefined : packagingTypeFilter,
        unit: unitFilter === ALL ? undefined : unitFilter,
        sort: "updatedAt",
        order: "desc",
        status:
          statusFilter === "all"
            ? undefined
            : statusFilter === "active"
              ? "active"
              : "inactive",
      }),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      row,
      status,
    }: {
      row: ProductPackaging;
      status: "active" | "inactive";
    }) => productPackagingService.setStatus(row._id, status),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-packaging"] });
      setConfirmRow(null);
      toastSuccess("Packaging status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const deleteMutation = useMutation({
    mutationFn: (row: ProductPackaging) => productPackagingService.remove(row._id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["product-packaging"] });
      setConfirmRow(null);
      toastSuccess("Packaging deleted.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to delete packaging."),
  });

  const rows = listQuery.data?.data ?? [];
  const pagination = listQuery.data?.meta?.pagination as PaginationMeta | undefined;
  const listError =
    listQuery.error instanceof ApiError
      ? listQuery.error.message
      : listQuery.isError
        ? "Unable to load packaging."
        : null;

  const confirmCopy = useMemo(() => {
    if (!confirmRow) return null;
    const label = (
      <span className="admin-modal-confirm-message-action">
        {confirmRow.row.packagingOption || confirmRow.row.packagingCode}
      </span>
    );
    switch (confirmRow.action) {
      case "deactivate":
        return {
          title: "Deactivate packaging?",
          confirmLabel: "Deactivate",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{label} will be hidden from new quotations.</>,
        };
      case "activate":
        return {
          title: "Activate packaging?",
          confirmLabel: "Activate",
          headerIcon: <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: <>{label} will be available for quotations again.</>,
        };
      case "delete":
        return {
          title: "Delete packaging?",
          confirmLabel: "Delete",
          headerIcon: <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />,
          lead: (
            <>
              {label} will be removed from the admin.
              {confirmRow.row.referencedInFinalizedQuotations ? (
                <>
                  {" "}
                  This option is referenced by finalized quotations — deletion may be blocked by
                  the server.
                </>
              ) : (
                <> Historical quotation data may still reference this option.</>
              )}
            </>
          ),
        };
    }
  }, [confirmRow]);

  const confirmAction = () => {
    if (!confirmRow) return;
    const { row, action } = confirmRow;
    if (action === "activate") {
      statusMutation.mutate({ row, status: "active" });
    } else if (action === "deactivate") {
      statusMutation.mutate({ row, status: "inactive" });
    } else if (action === "delete") {
      deleteMutation.mutate(row);
    }
  };

  const isSearchEmpty = Boolean(search) && rows.length === 0 && !listQuery.isLoading;

  return (
    <AdminResourceList
      title="Product Packaging"
      create={{
        label: "Add Packaging",
        onClick: () =>
          router.push(adminRoutes.salesProductPackagingNew),
      }}
      search={{
        placeholder: "Search by packaging code or option",
        value: searchInput,
        onChange: setSearchInput,
        statusFilter,
        onStatusFilterChange: setStatusFilter,
        filterExtension: (
          <>
            <AdminModalFilterSelect
              label="Packaging type"
              value={draftPackagingTypeFilter}
              options={packagingTypeFilterOptions}
              onChange={setDraftPackagingTypeFilter}
            />
            <AdminModalFilterSelect
              label="Unit"
              value={draftUnitFilter}
              options={unitFilterOptions}
              onChange={setDraftUnitFilter}
            />
          </>
        ),
        extraActiveFilterCount,
        onBeforeFilterOpen: () => {
          setDraftPackagingTypeFilter(packagingTypeFilter);
          setDraftUnitFilter(unitFilter);
        },
        onAfterFilterApply: () => {
          setPackagingTypeFilter(draftPackagingTypeFilter);
          setUnitFilter(draftUnitFilter);
          setPage(1);
        },
        onFilterReset: () => {
          setPackagingTypeFilter(ALL);
          setDraftPackagingTypeFilter(ALL);
          setUnitFilter(ALL);
          setDraftUnitFilter(ALL);
          setPage(1);
        },
      }}
      isLoading={listQuery.isLoading}
      errorMessage={listError}
      isEmpty={!listQuery.isLoading && rows.length === 0}
      empty={{
        title: isSearchEmpty ? "No packaging matches your search" : "No packaging yet",
        description: isSearchEmpty
          ? "Try another code or option — or clear filters."
          : "Add packaging options with images for quotations.",
        showCreateAction: true,
      }}
      pagination={pagination}
      onPageChange={setPage}
      dialogs={
        <AdminConfirmModal
          open={!!confirmRow}
          onOpenChange={(open) => !open && setConfirmRow(null)}
          title={confirmCopy?.title ?? "Confirm action"}
          headerIcon={confirmCopy?.headerIcon}
          onCancel={() => setConfirmRow(null)}
          onConfirm={confirmAction}
          confirmLabel={confirmCopy?.confirmLabel ?? "Confirm"}
          confirmVariant={
            confirmRow?.action === "deactivate" || confirmRow?.action === "delete"
              ? "danger"
              : "primary"
          }
          isLoading={statusMutation.isPending || deleteMutation.isPending}
        >
          {confirmCopy ? <AdminConfirmMessage lead={confirmCopy.lead} /> : null}
        </AdminConfirmModal>
      }
    >
      <AdminTable
        rows={rows}
        rowKey={(row) => row._id}
        columns={tableColumns}
        tableClassName="admin-table--packaging"
        timestamps={adminDefaultTimestamps()}
        actions={{
          actionCount: 4,
          render: (row) => (
            <>
              <AdminTableIconButton
                label="View packaging"
                onClick={() => router.push(adminRoutes.salesProductPackagingView(row._id))}
              >
                <HiOutlineEye className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Edit packaging"
                onClick={() => router.push(adminRoutes.salesProductPackagingEdit(row._id))}
              >
                <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
              <AdminTableIconButton
                label={row.status === "active" ? "Deactivate packaging" : "Activate packaging"}
                tone={row.status === "active" ? "danger" : "success"}
                onClick={() =>
                  setConfirmRow({
                    row,
                    action: row.status === "active" ? "deactivate" : "activate",
                  })
                }
              >
                {row.status === "active" ? (
                  <HiOutlineTrash className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                ) : (
                  <HiOutlinePower className="h-[1.125rem] w-[1.125rem]" aria-hidden />
                )}
              </AdminTableIconButton>
              <AdminTableIconButton
                label="Delete packaging"
                tone="danger"
                onClick={() => setConfirmRow({ row, action: "delete" })}
              >
                <HiOutlineXMark className="h-[1.125rem] w-[1.125rem]" aria-hidden />
              </AdminTableIconButton>
            </>
          ),
        }}
      />
    </AdminResourceList>
  );
}