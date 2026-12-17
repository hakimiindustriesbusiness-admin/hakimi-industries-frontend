"use client";

import { useState } from "react";
import { HiOutlineHome } from "react-icons/hi2";
import { AdminConfirmMessage, AdminConfirmModal } from "@/components/shared/admin-modal";
import { useLogout } from "@/features/admin/auth/hooks/use-logout";
import { cn } from "@/lib/utils/cn";

interface AdminSidebarBackToWebsiteProps {
  collapsed: boolean;
  onAfterLeave?: () => void;
}

export function AdminSidebarBackToWebsite({ collapsed, onAfterLeave }: AdminSidebarBackToWebsiteProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const logout = useLogout();

  const handleConfirm = () => {
    setConfirmOpen(false);
    onAfterLeave?.();
    logout.mutate({ redirectTo: "/" });
  };

  return (
    <>
      <button
        type="button"
        className={cn(
          "admin-sidebar-exit-link",
          collapsed && "admin-sidebar-exit-link--collapsed"
        )}
        onClick={() => setConfirmOpen(true)}
        title={collapsed ? "Back to website" : undefined}
      >
        <HiOutlineHome className="admin-sidebar-exit-icon shrink-0" aria-hidden />
        <span
          className={cn(
            "admin-sidebar-nav-label",
            collapsed && "admin-sidebar-nav-label--collapsed"
          )}
        >
          Back to website
        </span>
      </button>

      <AdminConfirmModal
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Leave admin portal?"
        headerIcon={<HiOutlineHome className="h-[1.125rem] w-[1.125rem]" aria-hidden />}
        onCancel={() => setConfirmOpen(false)}
        onConfirm={handleConfirm}
        cancelLabel="Cancel"
        confirmLabel="Confirm"
        isLoading={logout.isPending}
      >
        <AdminConfirmMessage lead="You're about to return to the main Hakimi Industries website. We'll sign you out of the admin portal so your account stays secure." />
      </AdminConfirmModal>
    </>
  );
}