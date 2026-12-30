import type { AdminTableColumn } from "@/components/shared/admin-table";
import { QuotationStatusBadge } from "@/features/admin/sales/quotations/components/quotation-status-badge";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  quotationCustomerName,
  quotationCustomerPhone,
} from "@/features/admin/sales/quotations/utils/quotation.mapper";
import {
  quotationPdfIsReady,
  quotationPdfIsStale,
} from "@/lib/constants/quotations.constants";
import { formatInr } from "@/lib/utils/format-inr";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";

export function quotationsTableColumns(): AdminTableColumn<Quotation>[] {
  return [
    {
      id: "quotationNumber",
      type: "text",
      header: "Quotation number",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.quotationNumber || "—",
    },
    {
      id: "quotationDate",
      type: "text",
      header: "Quotation date",
      colClass: "admin-table-col-date",
      getValue: (row) => formatAdminDateTime(row.quotationDate),
    },
    {
      id: "customer",
      type: "text",
      header: "Customer",
      colClass: "admin-table-col-name",
      getValue: (row) => quotationCustomerName(row),
    },
    {
      id: "phone",
      type: "text",
      header: "Phone number",
      colClass: "admin-table-col-phone",
      getValue: (row) => quotationCustomerPhone(row),
    },
    {
      id: "items",
      type: "text",
      header: "Items",
      colClass: "admin-table-col-count",
      getValue: (row) => String(row.items.length),
    },
    {
      id: "subtotal",
      type: "text",
      header: "Subtotal",
      colClass: "admin-table-col-amount tabular-nums",
      getValue: (row) => formatInr(row.subtotal),
    },
    {
      id: "discountTotal",
      type: "text",
      header: "Discount",
      colClass: "admin-table-col-amount tabular-nums",
      getValue: (row) => formatInr(row.discountTotal),
    },
    {
      id: "gstTotal",
      type: "text",
      header: "GST",
      colClass: "admin-table-col-amount tabular-nums",
      getValue: (row) => formatInr(row.gstTotal),
    },
    {
      id: "grandTotal",
      type: "text",
      header: "Grand total",
      colClass: "admin-table-col-amount tabular-nums",
      emphasis: true,
      getValue: (row) => formatInr(row.grandTotal),
    },
    {
      id: "status",
      type: "custom",
      header: "Status",
      colClass: "admin-table-col-status",
      render: (row) => <QuotationStatusBadge status={row.status} />,
    },
    {
      id: "pdf",
      type: "text",
      header: "PDF",
      colClass: "admin-table-col-parent",
      getValue: (row) => {
        if (quotationPdfIsStale(row.pdf.status)) return "Stale";
        if (quotationPdfIsReady(row.pdf.status)) return `v${row.pdf.currentVersion}`;
        return "Not generated";
      },
    },
  ];
}