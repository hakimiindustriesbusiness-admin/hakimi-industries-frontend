"use client";

import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AdminRecordField,
  AdminRecordFieldGrid,
  AdminRecordPanel,
  AdminRecordViewSectionHeader,
} from "@/components/shared/admin-record-page";
import { QuotationViewActions } from "@/features/admin/sales/quotations/components/quotation-view-actions";
import { QuotationViewStatusCards } from "@/features/admin/sales/quotations/components/quotation-view-status-cards";
import { QuotationLegalSummaryPanel } from "@/features/admin/sales/quotations/components/quotation-legal-summary-panel";
import { QuotationSummaryPanel } from "@/features/admin/sales/quotations/components/quotation-summary-panel";
import { QuotationSendModal } from "@/features/admin/sales/quotations/components/quotation-send-modal";
import { QuotationStatusModal } from "@/features/admin/sales/quotations/components/quotation-status-modal";
import { quotationsService } from "@/features/admin/sales/quotations/services/quotations.service";
import type { Quotation } from "@/features/admin/sales/quotations/types/quotation.types";
import {
  QUOTATIONS_QUERY_KEY,
  quotationSupplyTypeLabel,
  type QuotationStatusValue,
} from "@/lib/constants/quotations.constants";
import { indianStateByCode } from "@/lib/constants/indian-states.constants";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";
import { formatAdminDateTime } from "@/lib/utils/format-admin-datetime";
import { formatInr } from "@/lib/utils/format-inr";
import {
  quotationCustomerName,
  quotationCustomerPhone,
} from "@/features/admin/sales/quotations/utils/quotation.mapper";
import { QuotationPdfVersionsTable } from "@/features/admin/sales/quotations/components/quotation-pdf-versions-table";
import { QuotationPdfExpiryVisibilityDisplay } from "@/features/admin/sales/quotations/components/quotation-pdf-expiry-visibility";
import { formatQuotationExpirationDisplay } from "@/features/admin/sales/quotations/utils/quotation-expiration.utils";

interface QuotationViewContentProps {
  quotationId: string;
  quotation: Quotation;
  canManage?: boolean;
}

export function QuotationViewContent({
  quotationId,
  quotation,
  canManage = false,
}: QuotationViewContentProps) {
  const queryClient = useQueryClient();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [sendModalOpen, setSendModalOpen] = useState(false);

  const deliveryQuery = useQuery({
    queryKey: [QUOTATIONS_QUERY_KEY, quotationId, "delivery-history"],
    queryFn: () => quotationsService.deliveryHistory(quotationId),
    enabled: Boolean(quotationId),
  });

  const statusMutation = useMutation({
    mutationFn: (status: QuotationStatusValue) =>
      quotationsService.updateStatus(quotationId, status),
    onSuccess: () => {
      setStatusModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY, quotationId] });
      void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY] });
      toastSuccess("Status updated.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to update status."),
  });

  const sendMutation = useMutation({
    mutationFn: (payload: Parameters<typeof quotationsService.send>[1]) =>
      quotationsService.send(quotationId, payload),
    onSuccess: () => {
      setSendModalOpen(false);
      void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY, quotationId] });
      toastSuccess("Quotation sent.");
    },
    onError: (error) => showApiErrorToast(error, "Unable to send quotation."),
  });

  const pdfMutation = useMutation({
    mutationFn: () => quotationsService.generatePdf(quotationId),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: [QUOTATIONS_QUERY_KEY, quotationId] });
      void queryClient.invalidateQueries({
        queryKey: [QUOTATIONS_QUERY_KEY, quotationId, "pdf-versions"],
      });
      toastSuccess("PDF generation requested.");
    },
    onError: (error) => showApiErrorToast(error, "PDF generation is not available yet."),
  });

  const openPdfMutation = useMutation({
    mutationFn: () => quotationsService.getPdfUrl(quotationId),
    onSuccess: (result) => {
      if (result.downloadUrl) window.open(result.downloadUrl, "_blank", "noopener,noreferrer");
    },
    onError: (error) => showApiErrorToast(error, "PDF is not available."),
  });

  const stateLabel =
    indianStateByCode(quotation.placeOfSupplyStateCode)?.label ??
    quotation.placeOfSupplyState;
  const deliveryRows = deliveryQuery.data ?? [];

  const defaultRecipient =
    quotation.clientSnapshot.email?.trim() ||
    quotation.clientSnapshot.phoneNumber?.trim() ||
    "";

  return (
    <div className="admin-spec-view admin-quotation-view">
      {canManage ? (
        <QuotationViewActions
          pdfStatus={quotation.pdf.status}
          isGeneratingPdf={pdfMutation.isPending}
          onUpdateStatus={() => setStatusModalOpen(true)}
          onGeneratePdf={() => pdfMutation.mutate()}
          onSend={() => setSendModalOpen(true)}
        />
      ) : null}

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Quotation details" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Quotation number" value={quotation.quotationNumber || "—"} />
          <AdminRecordField label="Date" value={formatAdminDateTime(quotation.quotationDate)} />
          <AdminRecordField
            label="Expiry date"
            value={formatQuotationExpirationDisplay(quotation.expirationDate)}
          />
          <AdminRecordField
            label="Show expiry on PDF"
            value={
              <QuotationPdfExpiryVisibilityDisplay
                includeOnPdf={quotation.includeExpirationDateInPdf}
              />
            }
          />
        </AdminRecordFieldGrid>
        <QuotationViewStatusCards
          quotation={quotation}
          onOpenPdf={() => openPdfMutation.mutate()}
          isOpeningPdf={openPdfMutation.isPending}
        />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Customer" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="Name" value={quotationCustomerName(quotation)} />
          <AdminRecordField label="Phone" value={quotationCustomerPhone(quotation)} />
          <AdminRecordField label="Email" value={quotation.clientSnapshot.email ?? "—"} />
          <AdminRecordField label="GSTIN" value={quotation.clientSnapshot.gstin ?? "—"} />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Place of supply" />
        <AdminRecordFieldGrid className="admin-record-field-grid--view">
          <AdminRecordField label="State" value={stateLabel} />
          <AdminRecordField label="State code" value={quotation.placeOfSupplyStateCode} />
          <AdminRecordField
            label="Supply type"
            value={quotationSupplyTypeLabel(quotation.supplyType)}
          />
        </AdminRecordFieldGrid>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Line items" />
        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr className="admin-table-row">
                <th className="admin-table-th">Product</th>
                <th className="admin-table-th admin-table-th-center">Qty</th>
                <th className="admin-table-th admin-table-th-center">Unit price</th>
                <th className="admin-table-th admin-table-th-center">GST</th>
                <th className="admin-table-th admin-table-th-center">Line total</th>
              </tr>
            </thead>
            <tbody>
              {quotation.items.map((row) => (
                <tr key={row._id ?? `${row.productName}-${row.quantity}`} className="admin-table-row">
                  <td className="admin-table-td">
                    {row.productName}
                    {row.variantName ? ` / ${row.variantName}` : ""}
                    {row.packagingName ? ` (${row.packagingName})` : ""}
                  </td>
                  <td className="admin-table-td admin-table-td-center">
                    {row.quantity} {row.unit}
                  </td>
                  <td className="admin-table-td admin-table-td-center">{formatInr(row.unitPrice)}</td>
                  <td className="admin-table-td admin-table-td-center">
                    {row.gstApplicable ? formatInr(row.gstAmount) : "—"}
                  </td>
                  <td className="admin-table-td admin-table-td-center">{formatInr(row.lineTotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Totals" />
        <QuotationSummaryPanel summary={quotation} />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="PDF version history" />
        <QuotationPdfVersionsTable
          quotationId={quotationId}
          currentVersion={quotation.pdf.currentVersion}
        />
      </AdminRecordPanel>

      <AdminRecordPanel>
        <AdminRecordViewSectionHeader title="Summary" />
        <QuotationLegalSummaryPanel
          termsSnapshot={quotation.termsAndConditions}
          privacySnapshot={quotation.privacyPolicy}
        />
      </AdminRecordPanel>

      {(quotation.customerNotes || quotation.internalNotes) && (
        <AdminRecordPanel>
          <AdminRecordViewSectionHeader title="Notes" />
          <AdminRecordFieldGrid className="admin-record-field-grid--view">
            <AdminRecordField
              label="Customer notes"
              value={quotation.customerNotes ?? "—"}
              className="admin-record-form-span-full"
            />
            <AdminRecordField
              label="Internal notes"
              value={quotation.internalNotes ?? "—"}
              className="admin-record-form-span-full"
            />
          </AdminRecordFieldGrid>
        </AdminRecordPanel>
      )}

      {deliveryRows.length > 0 ? (
        <AdminRecordPanel>
          <AdminRecordViewSectionHeader title="Delivery history" />
          <ul className="admin-quotation-delivery-list">
            {deliveryRows.map((row, index) => (
              <li key={`${row.createdAt}-${index}`}>
                <strong>{row.channel}</strong> → {row.recipient} · {row.status}
                {row.errorMessage ? ` — ${row.errorMessage}` : ""}
                <span className="admin-form-hint"> {formatAdminDateTime(row.createdAt)}</span>
              </li>
            ))}
          </ul>
        </AdminRecordPanel>
      ) : null}

      <QuotationStatusModal
        open={statusModalOpen}
        onOpenChange={setStatusModalOpen}
        quotationLabel={quotation.quotationNumber}
        currentStatus={quotation.status}
        onConfirm={(status) => statusMutation.mutate(status)}
        isLoading={statusMutation.isPending}
      />

      <QuotationSendModal
        open={sendModalOpen}
        onOpenChange={setSendModalOpen}
        quotationLabel={quotation.quotationNumber}
        defaultRecipient={defaultRecipient}
        onConfirm={(payload) => sendMutation.mutate(payload)}
        isLoading={sendMutation.isPending}
      />
    </div>
  );
}