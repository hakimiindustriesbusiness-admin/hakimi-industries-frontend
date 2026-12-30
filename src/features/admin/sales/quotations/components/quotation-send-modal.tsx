"use client";

import { useEffect, useState } from "react";
import { HiOutlinePaperAirplane } from "react-icons/hi2";
import {
  AdminConfirmModal,
  AdminConfirmMessage,
  AdminModalFilterSelect,
} from "@/components/shared/admin-modal";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { QUOTATION_DELIVERY_CHANNELS } from "@/lib/constants/quotations.constants";
import type { QuotationDeliveryChannel } from "@/features/admin/sales/quotations/types/quotation.types";

interface QuotationSendModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  quotationLabel?: string;
  defaultRecipient?: string;
  onConfirm: (payload: {
    channel: QuotationDeliveryChannel;
    recipient: string;
    message?: string;
    subject?: string;
  }) => void;
  isLoading?: boolean;
}

export function QuotationSendModal({
  open,
  onOpenChange,
  quotationLabel,
  defaultRecipient = "",
  onConfirm,
  isLoading = false,
}: QuotationSendModalProps) {
  const [channel, setChannel] = useState<QuotationDeliveryChannel>("email");
  const [recipient, setRecipient] = useState(defaultRecipient);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (open) {
      setChannel("email");
      setRecipient(defaultRecipient);
      setSubject(quotationLabel ? `Quotation ${quotationLabel}` : "Quotation");
      setMessage("");
    }
  }, [open, defaultRecipient, quotationLabel]);

  const handleConfirm = () => {
    const trimmedRecipient = recipient.trim();
    if (!trimmedRecipient) return;
    onConfirm({
      channel,
      recipient: trimmedRecipient,
      subject: channel === "email" ? subject.trim() || undefined : undefined,
      message: message.trim() || undefined,
    });
  };

  return (
    <AdminConfirmModal
      open={open}
      onOpenChange={onOpenChange}
      title="Send quotation"
      headerIcon={<HiOutlinePaperAirplane className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
      onCancel={() => onOpenChange(false)}
      onConfirm={handleConfirm}
      confirmLabel="Send"
      isLoading={isLoading}
      confirmDisabled={!recipient.trim()}
    >
      <AdminConfirmMessage
        lead={
          <>
            Send {quotationLabel ? <strong>{quotationLabel}</strong> : "this quotation"} to the
            customer. A current, non-stale PDF is required.
          </>
        }
      />
      <AdminModalFilterSelect
        label="Channel"
        value={channel}
        options={QUOTATION_DELIVERY_CHANNELS.map((value) => ({
          value,
          label: value === "whatsapp" ? "WhatsApp" : "Email",
        }))}
        onChange={(value) => setChannel(value as QuotationDeliveryChannel)}
      />
      <FormField label="Recipient" required>
        <Input
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          placeholder={channel === "email" ? "email@example.com" : "+91…"}
        />
      </FormField>
      {channel === "email" ? (
        <FormField label="Subject">
          <Input value={subject} onChange={(event) => setSubject(event.target.value)} />
        </FormField>
      ) : null}
      <FormField label="Message">
        <Textarea rows={3} value={message} onChange={(event) => setMessage(event.target.value)} />
      </FormField>
    </AdminConfirmModal>
  );
}