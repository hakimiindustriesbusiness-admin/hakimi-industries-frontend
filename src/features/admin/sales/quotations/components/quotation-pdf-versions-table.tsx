"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { HiOutlineArrowDownTray, HiOutlineCheckCircle } from "react-icons/hi2";
import { AdminTableIconButton } from "@/components/shared/admin-table-icon-button";
import { AdminTableText } from "@/components/shared/admin-table-text";
import { Skeleton } from "@/components/ui/skeleton";
import { quotationsService } from "@/features/admin/sales/quotations/services/quotations.service";
import type { QuotationPdfVersion } from "@/features/admin/sales/quotations/types/quotation.types";
import { normalizeQuotationPdfVersions } from "@/features/admin/sales/quotations/utils/quotation.mapper";
import { QUOTATIONS_QUERY_KEY } from "@/lib/constants/quotations.constants";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast } from "@/lib/feedback/toast";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

interface QuotationPdfVersionsTableProps {
  quotationId: string;
  currentVersion: number;
}

export function QuotationPdfVersionsTable({
  quotationId,
  currentVersion,
}: QuotationPdfVersionsTableProps) {
  const versionsQuery = useQuery({
    queryKey: [QUOTATIONS_QUERY_KEY, quotationId, "pdf-versions"],
    queryFn: async () => {
      const rows = await quotationsService.listPdfVersions(quotationId);
      return normalizeQuotationPdfVersions(rows);
    },
    enabled: Boolean(quotationId),
  });

  const openVersionMutation = useMutation({
    mutationFn: (version: number) => quotationsService.getPdfVersionUrl(quotationId, version),
    onSuccess: (result) => {
      if (result.downloadUrl) window.open(result.downloadUrl, "_blank", "noopener,noreferrer");
    },
    onError: (error) => showApiErrorToast(error, "Unable to open this PDF version."),
  });

  if (versionsQuery.isLoading) {
    return <Skeleton className="admin-quotation-pdf-versions-skeleton h-24 w-full" />;
  }

  const listError =
    versionsQuery.error instanceof ApiError
      ? versionsQuery.error.message
      : versionsQuery.isError
        ? "Unable to load PDF version history."
        : null;

  if (listError) {
    return <p className="admin-spec-view-empty">{listError}</p>;
  }

  const rows = [...(versionsQuery.data ?? [])].sort((a, b) => b.version - a.version);

  if (rows.length === 0) {
    return (
      <p className="admin-spec-view-empty">
        No PDF versions yet. Generate a PDF to create the first version.
      </p>
    );
  }

  return (
    <div className="admin-quotation-pdf-versions-table-wrap">
      <div className="admin-list-table-panel">
        <div className="admin-table-scroll">
          <table className="admin-table admin-table--quotation-pdf-versions">
            <thead>
              <tr className="admin-table-row">
                <th className="admin-table-th admin-table-th-center admin-quotation-pdf-versions-col-version">
                  Version
                </th>
                <th className="admin-table-th admin-table-th-center admin-quotation-pdf-versions-col-current">
                  Current
                </th>
                <th className="admin-table-th">File name</th>
                <th className="admin-table-th admin-table-th-center">Generated</th>
                <th className="admin-table-th admin-table-th-center admin-table-th-actions admin-table-col-actions--1">
                  Download
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <PdfVersionRow
                  key={`pdf-v${row.version}-${row.generatedAt}`}
                  row={row}
                  isCurrent={row.version === currentVersion}
                  isOpening={
                    openVersionMutation.isPending &&
                    openVersionMutation.variables === row.version
                  }
                  onOpen={() => openVersionMutation.mutate(row.version)}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function PdfVersionRow({
  row,
  isCurrent,
  isOpening,
  onOpen,
}: {
  row: QuotationPdfVersion;
  isCurrent: boolean;
  isOpening: boolean;
  onOpen: () => void;
}) {
  return (
    <tr
      className={`admin-table-row${isCurrent ? " admin-quotation-pdf-versions-row--current" : ""}`}
    >
      <td className="admin-table-td admin-table-td-center admin-quotation-pdf-versions-col-version tabular-nums">
        v{row.version}
      </td>
      <td className="admin-table-td admin-table-td-center admin-quotation-pdf-versions-col-current">
        {isCurrent ? (
          <span
            className="admin-quotation-pdf-versions-current-icon"
            role="img"
            aria-label="Current"
            title="Current version"
          >
            <HiOutlineCheckCircle
              className="admin-quotation-pdf-versions-current-icon__glyph"
              aria-hidden
            />
          </span>
        ) : (
          <span className="admin-quotation-pdf-versions-not-current" aria-hidden>
            —
          </span>
        )}
      </td>
      <td className="admin-table-td">
        <AdminTableText className="admin-quotation-pdf-versions-filename">
          {row.fileName}
        </AdminTableText>
      </td>
      <td className="admin-table-td admin-table-td-center tabular-nums">
        {formatAdminDateTime(row.generatedAt)}
      </td>
      <td className="admin-table-td admin-table-td-actions">
        <AdminTableIconButton
          label={`Download PDF version ${row.version}`}
          onClick={onOpen}
          disabled={isOpening}
        >
          <HiOutlineArrowDownTray className="h-[1.125rem] w-[1.125rem]" aria-hidden />
        </AdminTableIconButton>
      </td>
    </tr>
  );
}