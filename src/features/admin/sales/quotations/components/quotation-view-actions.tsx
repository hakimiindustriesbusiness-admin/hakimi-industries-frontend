"use client";

import {
  HiOutlineArrowPath,
  HiOutlineBolt,
  HiOutlineDocumentPlus,
  HiOutlinePaperAirplane,
} from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import {
  quotationPdfIsReady,
  quotationPdfIsStale,
  type QuotationPdfStatusValue,
} from "@/lib/constants/quotations.constants";
import { cn } from "@/lib/utils/cn";

interface QuotationViewActionsProps {
  onUpdateStatus: () => void;
  onGeneratePdf: () => void;
  onSend: () => void;
  pdfStatus: QuotationPdfStatusValue | undefined;
  isGeneratingPdf?: boolean;
}

const toolbarBtn =
  "admin-quotation-view-toolbar__btn h-9 rounded-[var(--radius-md)] px-3.5 text-sm font-semibold";

export function QuotationViewActions({
  onUpdateStatus,
  onGeneratePdf,
  onSend,
  pdfStatus,
  isGeneratingPdf = false,
}: QuotationViewActionsProps) {
  const pdfReady = quotationPdfIsReady(pdfStatus);
  const pdfStale = quotationPdfIsStale(pdfStatus);

  return (
    <div className="admin-quotation-view-toolbar" aria-label="Quotation actions">
      <div className="admin-quotation-view-toolbar__lead">
        <HiOutlineBolt className="admin-quotation-view-toolbar__lead-icon" aria-hidden />
        <div>
          <p className="admin-quotation-view-toolbar__title">Quotation actions</p>
          <p className="admin-quotation-view-toolbar__hint">Update status, PDF, and delivery</p>
        </div>
      </div>
      <div className="admin-quotation-view-toolbar__actions">
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={cn(toolbarBtn, "admin-quotation-view-toolbar__btn--ghost")}
          onClick={onUpdateStatus}
        >
          <HiOutlineArrowPath className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
          Update status
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={cn(toolbarBtn, "admin-quotation-view-toolbar__btn--ghost")}
          onClick={onGeneratePdf}
          isLoading={isGeneratingPdf}
        >
          <HiOutlineDocumentPlus className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
          Generate PDF
        </Button>
        <Button
          type="button"
          size="sm"
          variant="ghost"
          className={cn(toolbarBtn, "admin-quotation-view-toolbar__btn--gold")}
          onClick={onSend}
          disabled={!pdfReady || pdfStale}
        >
          <HiOutlinePaperAirplane className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
          Send quotation
        </Button>
      </div>
    </div>
  );
}