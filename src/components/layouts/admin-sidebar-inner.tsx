"use client";

import { AdminSidebarBackToWebsite } from "@/components/layouts/admin-sidebar-back-to-website";
import { AdminSidebarBrand, AdminSidebarDrawerHead } from "@/components/layouts/admin-sidebar-brand";
import { AdminSidebarNav } from "@/components/layouts/admin-sidebar-nav";
import { cn } from "@/lib/utils/cn";

export type AdminSidebarInnerVariant = "desktop" | "drawer";

interface AdminSidebarInnerProps {
  variant: AdminSidebarInnerVariant;
  pathname: string;
  collapsed: boolean;
  onClose?: () => void;
  onRequestExpand?: () => void;
}

export function AdminSidebarInner({
  variant,
  pathname,
  collapsed,
  onClose,
  onRequestExpand,
}: AdminSidebarInnerProps) {
  const isDrawer = variant === "drawer";
  const navCollapsed = isDrawer ? false : collapsed;

  return (
    <div
      className={cn(
        "admin-sidebar-inner flex h-full flex-col",
        isDrawer && "admin-sidebar-inner--drawer"
      )}
    >
      {isDrawer ? (
        <AdminSidebarDrawerHead onClose={onClose!} />
      ) : (
        <AdminSidebarBrand collapsed={collapsed} />
      )}

      <AdminSidebarNav
        pathname={pathname}
        collapsed={navCollapsed}
        onNavigate={isDrawer ? onClose : undefined}
        onRequestExpand={onRequestExpand}
      />

      <div className="admin-sidebar-bottom">
        <AdminSidebarBackToWebsite
          collapsed={navCollapsed}
          onAfterLeave={isDrawer ? onClose : undefined}
        />
      </div>
    </div>
  );
}