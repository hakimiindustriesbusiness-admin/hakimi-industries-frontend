"use client";

import { useEffect, useState } from "react";
import { HiOutlineShoppingCart } from "react-icons/hi2";
import {
  AdminConfirmModal,
  AdminConfirmMessage,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import {
  ENQUIRY_PURCHASE_STATUS_OPTIONS,
  type EnquiryPurchaseStatusValue,
} from "@/lib/constants/enquiries.constants";
import { enquiryPurchaseStatusLabel } from "@/features/admin/sales/enquiries/utils/enquiry.mapper";

interface EnquiryPurchaseStatusModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  enquiryLabel?: string;
  currentStatus?: EnquiryPurchaseStatusValue;
  onConfirm: (status: EnquiryPurchaseStatusValue) => void;
  isLoading?: boolean;
}

export function EnquiryPurchaseStatusModal({
  open,
  onOpenChange,
  enquiryLabel,
  currentStatus = "pending",
  onConfirm,
  isLoading = false,
}: EnquiryPurchaseStatusModalProps) {
  const [draftStatus, setDraftStatus] = useState<EnquiryPurchaseStatusValue>(currentStatus);

  useEffect(() => {
    if (open) {
      setDraftStatus(currentStatus);
    }
  }, [open, currentStatus]);

  const handleConfirm = () => {
    onConfirm(draftStatus);
  };

  const labelHighlight = enquiryLabel ? (
    <span className="admin-modal-confirm-message-action">{enquiryLabel}</span>
  ) : (
    "This enquiry"
  );

  return (
    <AdminConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Update purchase status"
      headerIcon={<HiOutlineShoppingCart className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
      onCancel={() => onOpenChange(false)}
      onConfirm={handleConfirm}
      confirmLabel="Save status"
      isLoading={isLoading}
      confirmDisabled={draftStatus === currentStatus}
    >
      <AdminConfirmMessage
        lead={
          <>
            Set purchase status for {labelHighlight}. Current status:{" "}
            <strong>{enquiryPurchaseStatusLabel(currentStatus)}</strong>.
          </>
        }
      />
      <AdminModalFilterSelect
        label="Purchase status"
        value={draftStatus}
        options={ENQUIRY_PURCHASE_STATUS_OPTIONS.map((option) => ({
          value: option.value,
          label: option.label,
        }))}
        onChange={(value) => setDraftStatus(value as EnquiryPurchaseStatusValue)}
      />
    </AdminConfirmModal>
  );
}