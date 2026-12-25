"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { HiOutlinePencilSquare } from "react-icons/hi2";
import { AdminListPrimaryAction } from "@/components/shared/admin-list-primary-action";
import { cn } from "@/lib/utils/cn";

interface AdminRecordFormActionsProps {
  cancelHref: string;
  submitLabel?: string;
  isLoading?: boolean;
  submitDisabled?: boolean;
  formId: string;
}

export function AdminRecordFormActions({
  cancelHref,
  submitLabel = "Save",
  isLoading = false,
  submitDisabled = false,
  formId,
}: AdminRecordFormActionsProps) {
  return (
    <div className="admin-record-form-actions">
      <Link href={cancelHref} className="admin-btn admin-record-form-cancel">
        Cancel
      </Link>
      <AdminListPrimaryAction
        type="submit"
        form={formId}
        isLoading={isLoading}
        disabled={submitDisabled || isLoading}
      >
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
    <Link
      href={href}
      className={cn(
        "admin-btn admin-list-primary-action admin-record-edit-action",
        "inline-flex h-10 items-center justify-center gap-2 rounded-[var(--radius-md)] px-4 text-sm font-semibold",
        "text-[var(--btn-primary-fg)] no-underline"
      )}
    >
      <HiOutlinePencilSquare className="h-[1.125rem] w-[1.125rem] shrink-0" aria-hidden />
      <span>{label}</span>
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