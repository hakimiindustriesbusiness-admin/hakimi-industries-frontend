"use client";

import { AdminMediaAttachmentUpload } from "@/components/shared/admin-media-attachment-upload";
import { MEDIA_MODULES } from "@/lib/constants/media.constants";
import { enquiryAttachmentFormSchema } from "@/features/admin/sales/enquiries/schemas/enquiry.schema";
import type { z } from "zod";

export type EnquiryAttachmentFormItem = z.infer<typeof enquiryAttachmentFormSchema>;

function displayNameFromKey(key: string): string {
  const parts = key.split("/");
  return parts[parts.length - 1] ?? key;
}

interface EnquiryAttachmentsEditorProps {
  value: EnquiryAttachmentFormItem[];
  onChange: (next: EnquiryAttachmentFormItem[]) => void;
  disabled?: boolean;
}

/** Single optional attachment (image or document). */
export function EnquiryAttachmentsEditor({
  value,
  onChange,
  disabled = false,
}: EnquiryAttachmentsEditorProps) {
  const attachment = value[0] ?? null;

  return (
    <AdminMediaAttachmentUpload
      className="admin-enquiry-attachment-upload admin-enquiry-attachment-upload--single"
      module={MEDIA_MODULES.enquiries}
      value={attachment ? { key: attachment.key, url: attachment.url } : null}
      displayFileName={attachment?.fileName}
      previewSize="large"
      disabled={disabled}
      showExternalError={false}
      label=""
      onChange={(media, meta) => {
        if (!media?.key || !media.url) {
          onChange([]);
          return;
        }
        onChange([
          {
            key: media.key,
            url: media.url,
            fileName: meta?.pickedFileName ?? attachment?.fileName ?? displayNameFromKey(media.key),
            mimeType: meta?.mimeType ?? attachment?.mimeType,
            fileSize: meta?.fileSize ?? attachment?.fileSize,
          },
        ]);
      }}
    />
  );
}