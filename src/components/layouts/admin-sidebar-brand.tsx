"use client";

import Link from "next/link";
import { HiOutlineXMark } from "react-icons/hi2";
import { adminRoutes } from "@/config/admin-routes.config";
import { BrandLogo } from "@/components/shared/brand-logo";
import { cn } from "@/lib/utils/cn";

interface AdminSidebarBrandProps {
  collapsed: boolean;
  onNavigate?: () => void;
}

/** Desktop rail: logo row only. */
export function AdminSidebarBrand({ collapsed, onNavigate }: AdminSidebarBrandProps) {
  return (
    <div
      className={cn(
        "admin-sidebar-brand-row flex items-center border-b border-white/10",
        collapsed ? "admin-sidebar-brand-row--collapsed" : "admin-sidebar-brand-row--expanded"
      )}
    >
      <Link
        href={adminRoutes.overview}
        onClick={onNavigate}
        className={cn(
          "admin-sidebar-logo-link min-w-0",
          collapsed && "admin-sidebar-logo-link--collapsed"
        )}
      >
        <BrandLogo
          variant="sidebar"
          size="sidebar"
          bare
          priority
          sidebarCollapsed={collapsed}
          className="w-full justify-center"
        />
      </Link>
    </div>
  );
}

interface AdminSidebarDrawerHeadProps {
  onClose: () => void;
}

/** Mobile drawer: menu label, close control, and logo. */
export function AdminSidebarDrawerHead({ onClose }: AdminSidebarDrawerHeadProps) {
  return (
    <div className="admin-sidebar-drawer-head border-b border-white/10">
      <div className="admin-sidebar-drawer-head-bar">
        <p className="admin-sidebar-drawer-label">Menu</p>
        <button
          type="button"
          className="admin-sidebar-close shrink-0 text-[var(--admin-sidebar-foreground)]"
          onClick={onClose}
          aria-label="Close navigation"
        >
          <HiOutlineXMark className="h-5 w-5" />
        </button>
      </div>
      <Link
        href={adminRoutes.overview}
        className="admin-sidebar-logo-link min-w-0"
        onClick={onClose}
      >
        <BrandLogo
          variant="sidebar"
          size="sidebar"
          bare
          priority
          sidebarCollapsed={false}
          className="w-full justify-start"
        />
      </Link>
    </div>
  );
}