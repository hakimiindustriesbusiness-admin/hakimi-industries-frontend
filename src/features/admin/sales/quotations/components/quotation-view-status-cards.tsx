"use client";

import type { IconType } from "react-icons";
import {
  HiOutlineArrowTopRightOnSquare,
  HiOutlineBanknotes,
  HiOutlineCurrencyDollar,
  HiOutlineDocumentText,
  HiOutlineSignal,
} from "react-icons/hi2";
import { Badge, type BadgeVariant } from "@/components/ui/badge";
import { quotationStatusBadgeVariant } from "@/features/admin/sales/quotations/components/quotation-status-badge";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  quotationCurrencyLabel,
  quotationPdfIsReady,
  quotationPdfStatusLabel,
  quotationStatusLabel,
  type QuotationCurrencyValue,
  type QuotationPdfStatusValue,
} from "@/lib/constants/quotations.constants";
import { cn } from "@/lib/utils/cn";

function quotationPdfBadgeVariant(
  pdfStatus: QuotationPdfStatusValue | undefined
): BadgeVariant {
  switch (pdfStatus) {
    case "generated":
      return "success";
    case "stale":
      return "warning";
    case "failed":
      return "danger";
    case "pending":
      return "info";
    default:
      return "default";
  }
}

function currencyIcon(currency: string): IconType {
  return currency === "USD" ? HiOutlineCurrencyDollar : HiOutlineBanknotes;
}

function normalizeCurrencyCode(currency: string | undefined): QuotationCurrencyValue {
  return currency === "USD" ? "USD" : "INR";
}

function StatusCardIcon({ icon: Icon }: { icon: IconType }) {
  return (
    <span className="admin-quotation-view-status-card__icon-ring" aria-hidden>
      <Icon className="admin-quotation-view-status-card__icon" />
    </span>
  );
}

interface QuotationViewStatusCardsProps {
  quotation: Quotation;
  onOpenPdf: () => void;
  isOpeningPdf?: boolean;
}

export function QuotationViewStatusCards({
  quotation,
  onOpenPdf,
  isOpeningPdf = false,
}: QuotationViewStatusCardsProps) {
  const pdf = quotation.pdf;
  const pdfReady = quotationPdfIsReady(pdf.status);
  const currencyCode = normalizeCurrencyCode(quotation.currency);
  const CurrencyIcon = currencyIcon(currencyCode);

  return (
    <div className="admin-quotation-view-status-row">
      <div
        className={cn(
          "admin-quotation-view-status-card",
          `admin-quotation-view-status-card--status-${quotation.status}`
        )}
      >
        <StatusCardIcon icon={HiOutlineSignal} />
        <span className="admin-quotation-view-status-card__label">Quotation status</span>
        <div className="admin-quotation-view-status-card__status-value">
          <Badge
            variant={quotationStatusBadgeVariant(quotation.status)}
            className="admin-quotation-view-status-card__badge"
          >
            {quotationStatusLabel(quotation.status)}
          </Badge>
        </div>
      </div>

      <div
        className={cn(
          "admin-quotation-view-status-card",
          `admin-quotation-view-status-card--currency-${currencyCode.toLowerCase()}`
        )}
      >
        <StatusCardIcon icon={CurrencyIcon} />
        <span className="admin-quotation-view-status-card__label">Currency</span>
        <span className="admin-quotation-view-status-card__value-pill">
          {quotationCurrencyLabel(quotation.currency)}
        </span>
      </div>

      <div
        className={cn(
          "admin-quotation-view-status-card admin-quotation-view-status-card--pdf",
          `admin-quotation-view-status-card--pdf-${pdf.status}`
        )}
      >
        <StatusCardIcon icon={HiOutlineDocumentText} />
        <span className="admin-quotation-view-status-card__label">PDF</span>
        <div className="admin-quotation-view-status-card__pdf-value">
          <Badge
            variant={quotationPdfBadgeVariant(pdf.status)}
            className="admin-quotation-view-status-card__badge"
          >
            {quotationPdfStatusLabel(pdf.status, pdf.currentVersion)}
          </Badge>
          {pdfReady ? (
            <button
              type="button"
              className="admin-quotation-view-status-card__open-pdf"
              onClick={onOpenPdf}
              disabled={isOpeningPdf}
            >
              <HiOutlineArrowTopRightOnSquare className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {isOpeningPdf ? "Opening…" : "Open PDF"}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}