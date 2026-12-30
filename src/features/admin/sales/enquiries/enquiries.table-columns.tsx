"use client";

import type { AdminTableColumn } from "@/components/shared/admin-table";
import type { Enquiry } from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  enquiryPurchaseStatusLabel,
  enquirySourceLabel,
  enquiryStatusLabel,
} from "@/features/admin/sales/enquiries/utils/enquiry.mapper";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";
import { Badge } from "@/components/ui/badge";

export function enquiriesTableColumns(): AdminTableColumn<Enquiry>[] {
  return [
    {
      id: "enquiryNumber",
      type: "text",
      header: "Enquiry number",
      colClass: "admin-table-col-code",
      emphasis: true,
      getValue: (row) => row.enquiryNumber || "—",
    },
    {
      id: "enquiryDateTime",
      type: "text",
      header: "Date & time",
      colClass: "admin-table-col-datetime",
      getValue: (row) => formatAdminDateTime(row.enquiryDateTime),
    },
    {
      id: "clientName",
      type: "text",
      header: "Client name",
      colClass: "admin-table-col-name",
      getValue: (row) => row.clientName ?? row.client?.name ?? "—",
    },
    {
      id: "phoneNumber",
      type: "text",
      header: "Phone number",
      colClass: "admin-table-col-parent",
      getValue: (row) => row.phoneNumber ?? row.client?.phoneNumber ?? "—",
    },
    {
      id: "source",
      type: "text",
      header: "Source",
      colClass: "admin-table-col-parent",
      getValue: (row) => enquirySourceLabel(row.source),
    },
    {
      id: "enquiryStatus",
      type: "custom",
      header: "Enquiry status",
      colClass: "admin-table-col-status",
      render: (row) => (
        <Badge
          variant={
            row.enquiryStatus === "closed"
              ? "danger"
              : row.enquiryStatus === "in_progress"
                ? "warning"
                : "success"
          }
        >
          {enquiryStatusLabel(row.enquiryStatus)}
        </Badge>
      ),
    },
    {
      id: "purchaseStatus",
      type: "custom",
      header: "Purchase status",
      colClass: "admin-table-col-status",
      placement: "beforeTimestamps",
      render: (row) => (
        <Badge
          variant={
            row.purchaseStatus === "purchased"
              ? "success"
              : row.purchaseStatus === "not_purchased"
                ? "danger"
                : "warning"
          }
        >
          {enquiryPurchaseStatusLabel(row.purchaseStatus)}
        </Badge>
      ),
    },
  ];
}