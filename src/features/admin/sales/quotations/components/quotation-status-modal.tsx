"use client";

import { useMemo, useState } from "react";
import { HiOutlineArrowPath } from "react-icons/hi2";
import {
  AdminConfirmModal,
  AdminConfirmMessage,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import {
  QUOTATION_STATUS_OPTIONS,
  type QuotationStatusValue,
} from "@/lib/constants/quotations.constants";

const ALLOWED_TRANSITIONS: Partial<Record<QuotationStatusValue, QuotationStatusValue[]>> = {
  draft: ["cancelled", "expired"],
  sent: ["accepted", "rejected", "expired", "cancelled"],
  accepted: ["cancelled"],
  rejected: ["cancelled"],
  expired: ["cancelled"],
};

interface QuotationStatusModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quotationLabel?: string;
  currentStatus: QuotationStatusValue;
  onConfirm: (status: QuotationStatusValue) => void;
  isLoading?: boolean;
}

export function QuotationStatusModal({
  open,
  onOpenChange,
  quotationLabel,
  currentStatus,
  onConfirm,
  isLoading = false,
}: QuotationStatusModalProps) {
  const options = useMemo(() => {
    const allowed = ALLOWED_TRANSITIONS[currentStatus] ?? [];
    return QUOTATION_STATUS_OPTIONS.filter((row) => allowed.includes(row.value));
  }, [currentStatus]);

  const [draftStatus, setDraftStatus] = useState<QuotationStatusValue | "">("");
  const selectedStatus = draftStatus || options[0]?.value || "";

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      setDraftStatus("");
    }
    onOpenChange(next);
  };

  const handleConfirm = () => {
    if (!selectedStatus || selectedStatus === currentStatus) return;
    onConfirm(selectedStatus);
  };

  const labelHighlight = quotationLabel ? (
    <span className="admin-modal-confirm-message-action">{quotationLabel}</span>
  ) : (
    "This quotation"
  );

  return (
    <AdminConfirmModal
      open={open}
      onOpenChange={handleOpenChange}
      title="Update quotation status"
      headerIcon={<HiOutlineArrowPath className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
      onCancel={() => handleOpenChange(false)}
      onConfirm={handleConfirm}
      confirmLabel="Save status"
      isLoading={isLoading}
      confirmDisabled={
        !selectedStatus || selectedStatus === currentStatus || options.length === 0
      }
    >
      <AdminConfirmMessage
        lead={
          <>
            Change status for {labelHighlight}. Status <strong>Sent</strong> is set only after a
            successful send.
          </>
        }
      />
      {options.length === 0 ? (
        <p className="admin-form-hint">No manual status changes are available for this quotation.</p>
      ) : (
        <AdminModalFilterSelect
          label="New status"
          value={selectedStatus}
          options={options.map((option) => ({
            value: option.value,
            label: option.label,
          }))}
          onChange={(value) => setDraftStatus(value as QuotationStatusValue)}
        />
      )}
    </AdminConfirmModal>
  );
}