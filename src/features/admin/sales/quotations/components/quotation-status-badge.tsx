"use client";

import { Badge } from "@/components/ui/badge";
import {
  quotationStatusLabel,
  type QuotationStatusValue,
} from "@/lib/constants/quotations.constants";

export function quotationStatusBadgeVariant(
  status: QuotationStatusValue
): "default" | "success" | "warning" | "danger" | "info" {
  switch (status) {
    case "accepted":
      return "success";
    case "sent":
      return "info";
    case "draft":
      return "default";
    case "rejected":
    case "cancelled":
      return "danger";
    case "expired":
      return "warning";
    default:
      return "default";
  }
}

interface QuotationStatusBadgeProps {
  status: QuotationStatusValue;
}

export function QuotationStatusBadge({ status }: QuotationStatusBadgeProps) {
  return (
    <Badge variant={quotationStatusBadgeVariant(status)}>
      {quotationStatusLabel(status)}
    </Badge>
  );
}