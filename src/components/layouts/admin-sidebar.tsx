"use client";

import { usePathname } from "next/navigation";
import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { AdminSidebarInner } from "@/components/layouts/admin-sidebar-inner";
import { useLockBodyScroll } from "@/hooks/use-lock-body-scroll";
import { cn } from "@/lib/utils/cn";

interface AdminSidebarProps {
  mobileOpen: boolean;
  onMobileOpenChange: (open: boolean) => void;
  collapsed: boolean;
  onToggleCollapsed: () => void;
}

export function AdminSidebar({
  mobileOpen,
  onMobileOpenChange,
  collapsed,
  onToggleCollapsed,
}: AdminSidebarProps) {
  const pathname = usePathname();
  useLockBodyScroll(mobileOpen);

  return (
    <>
      <div className="admin-sidebar-desktop-host hidden lg:sticky lg:top-0 lg:block lg:h-dvh lg:shrink-0">
        <aside
          className={cn(
            "admin-sidebar relative h-full overflow-hidden",
            collapsed ? "admin-sidebar--collapsed" : "admin-sidebar--expanded"
          )}
        >
          <AdminSidebarInner
            variant="desktop"
            pathname={pathname}
            collapsed={collapsed}
          />
        </aside>
        <button
          type="button"
          className={cn(
            "admin-sidebar-rail-toggle",
            collapsed && "admin-sidebar-rail-toggle--collapsed"
          )}
          onClick={onToggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
        >
          {collapsed ? (
            <HiOutlineChevronRight className="h-4 w-4" />
          ) : (
            <HiOutlineChevronLeft className="h-4 w-4" />
          )}
        </button>
      </div>

      <div
        className={cn(
          "admin-sidebar-drawer lg:hidden",
          mobileOpen && "admin-sidebar-drawer--open"
        )}
        aria-hidden={!mobileOpen}
      >
        <button
          type="button"
          className="admin-sidebar-drawer-backdrop"
          onClick={() => onMobileOpenChange(false)}
          aria-label="Close menu overlay"
          tabIndex={mobileOpen ? 0 : -1}
        />
        <aside className="admin-sidebar admin-sidebar-drawer-panel">
          <AdminSidebarInner
            variant="drawer"
            pathname={pathname}
            collapsed={false}
            onClose={() => onMobileOpenChange(false)}
          />
        </aside>
      </div>
    </>
  );
}