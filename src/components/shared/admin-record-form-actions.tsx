"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { AdminListPrimaryAction } from "@/components/shared/admin-list-primary-action";

interface AdminRecordFormActionsProps {
  cancelHref: string;
  submitLabel?: string;
  isLoading?: boolean;
  formId: string;
}

export function AdminRecordFormActions({
  cancelHref,
  submitLabel = "Save",
  isLoading = false,
  formId,
}: AdminRecordFormActionsProps) {
  return (
    <div className="admin-record-form-actions">
      <Link href={cancelHref} className="admin-btn admin-record-form-cancel">
        Cancel
      </Link>
      <AdminListPrimaryAction type="submit" form={formId} isLoading={isLoading}>
        {submitLabel}
      </AdminListPrimaryAction>
    </div>
  );
}

interface AdminRecordEditLinkActionProps {
  href: string;
  label?: string;
}

export function AdminRecordEditLinkAction({ href, label = "Edit" }: AdminRecordEditLinkActionProps) {
  return (
    <Link href={href} className="admin-btn admin-list-primary-action">
      {label}
    </Link>
  );
}

/** After save: return to view or list. */
export function useAdminRecordAfterSave() {
  const router = useRouter();
  return {
    goTo(href: string) {
      router.push(href);
    },
    replace(href: string) {
      router.replace(href);
    },
  };
}