"use client";

import { HiOutlineClipboardDocumentList, HiOutlineShoppingBag } from "react-icons/hi2";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import type { Enquiry } from "@/features/admin/sales/enquiries/types/enquiry.types";
import {
  enquiryPurchaseStatusLabel,
  enquiryStatusLabel,
} from "@/features/admin/sales/enquiries/utils/enquiry.mapper";
import { cn } from "@/lib/utils/cn";

function enquiryStatusBadgeVariant(status: Enquiry["enquiryStatus"]): BadgeVariant {
  if (status === "closed") return "danger";
  if (status === "in_progress") return "warning";
  if (status === "quotation_created") return "gold";
  return "info";
}

function purchaseStatusBadgeVariant(status: Enquiry["purchaseStatus"]): BadgeVariant {
  if (status === "purchased") return "success";
  if (status === "not_purchased") return "danger";
  return "warning";
}

export function EnquiryViewStatusCards({ enquiry }: { enquiry: Enquiry }) {
  const enquiryVariant = enquiryStatusBadgeVariant(enquiry.enquiryStatus);
  const purchaseVariant = purchaseStatusBadgeVariant(enquiry.purchaseStatus);

  return (
    <div className="admin-enquiry-view-status-row">
      <div
        className={cn(
          "admin-enquiry-view-status-card",
          `admin-enquiry-view-status-card--enquiry-${enquiry.enquiryStatus}`
        )}
      >
        <HiOutlineClipboardDocumentList className="admin-enquiry-view-status-card__icon" aria-hidden />
        <span className="admin-enquiry-view-status-card__label">Enquiry status</span>
        <Badge variant={enquiryVariant} className="admin-enquiry-view-status-card__badge">
          {enquiryStatusLabel(enquiry.enquiryStatus)}
        </Badge>
      </div>
      <div
        className={cn(
          "admin-enquiry-view-status-card",
          `admin-enquiry-view-status-card--purchase-${enquiry.purchaseStatus}`
        )}
      >
        <HiOutlineShoppingBag className="admin-enquiry-view-status-card__icon" aria-hidden />
        <span className="admin-enquiry-view-status-card__label">Purchase status</span>
        <Badge variant={purchaseVariant} className="admin-enquiry-view-status-card__badge">
          {enquiryPurchaseStatusLabel(enquiry.purchaseStatus)}
        </Badge>
      </div>
    </div>
  );
}