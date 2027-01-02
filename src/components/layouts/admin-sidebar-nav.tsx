"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { HiOutlineChevronDown } from "react-icons/hi2";
import { adminNavigation, type AdminNavItem } from "@/config/navigation.config";
import { isActivePath } from "@/lib/navigation/is-active-path";
import { cn } from "@/lib/utils/cn";

function navGroupHasActiveChild(item: AdminNavItem, pathname: string): boolean {
  return (
    item.children?.some(
      (child) => child.isActive?.(pathname) ?? isActivePath(pathname, child.href)
    ) ?? false
  );
}

function getActiveNavGroupId(pathname: string): string | null {
  for (const item of adminNavigation) {
    if (item.children && navGroupHasActiveChild(item, pathname)) {
      return item.id;
    }
  }
  return null;
}

function NavLink({
  item,
  pathname,
  collapsed,
  subMenu,
  onNavigate,
}: {
  item: AdminNavItem;
  pathname: string;
  collapsed: boolean;
  subMenu?: boolean;
  onNavigate?: () => void;
}) {
  if (!item.href) return null;
  const active = item.isActive?.(pathname) ?? isActivePath(pathname, item.href);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      title={collapsed ? item.label : undefined}
      onClick={() => onNavigate?.()}
      className={cn(
        "admin-sidebar-nav-link flex items-center rounded-[var(--radius-md)] font-medium",
        collapsed && !subMenu ? "gap-0" : "gap-2.5",
        subMenu ? "admin-sidebar-nav-link--sub" : "admin-sidebar-nav-link--primary",
        active && "admin-sidebar-nav-link--active",
        collapsed && !subMenu && "admin-sidebar-nav-link--icon-only",
        collapsed && subMenu && "hidden"
      )}
    >
      {Icon && <Icon className="admin-sidebar-nav-icon shrink-0" aria-hidden />}
      <span
        className={cn(
          "admin-sidebar-nav-label",
          collapsed && "admin-sidebar-nav-label--collapsed"
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

function NavGroup({
  item,
  pathname,
  collapsed,
  isOpen,
  onToggle,
  onNavigate,
  onRequestExpand,
}: {
  item: AdminNavItem;
  pathname: string;
  collapsed: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onNavigate?: () => void;
  onRequestExpand?: () => void;
}) {
  const childActive = navGroupHasActiveChild(item, pathname);
  const Icon = item.icon;

  if (collapsed) {
    return (
      <div className="admin-sidebar-nav-section admin-sidebar-nav-section--collapsed">
        <button
          type="button"
          title={`${item.label} (expand sidebar for submenu)`}
          aria-label={`${item.label}, expand sidebar to show submenu`}
          onClick={onRequestExpand}
          className={cn(
            "admin-sidebar-nav-link admin-sidebar-nav-link--primary admin-sidebar-nav-link--icon-only admin-sidebar-nav-link--section flex w-full items-center justify-center rounded-[var(--radius-md)]",
            childActive && "admin-sidebar-nav-link--active"
          )}
        >
          {Icon && <Icon className="admin-sidebar-nav-icon shrink-0" aria-hidden />}
        </button>
      </div>
    );
  }

  return (
    <div className="admin-sidebar-nav-section">
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "admin-sidebar-nav-group-trigger",
          childActive && "admin-sidebar-nav-group-trigger--child-active"
        )}
        aria-expanded={isOpen}
      >
        <span className="inline-flex min-w-0 items-center gap-2.5">
          {Icon && <Icon className="admin-sidebar-nav-icon shrink-0" aria-hidden />}
          <span className="admin-sidebar-nav-label truncate">{item.label}</span>
        </span>
        <HiOutlineChevronDown
          className={cn("admin-sidebar-nav-chevron h-4 w-4 shrink-0", isOpen && "rotate-180")}
          aria-hidden
        />
      </button>
      <div
        className={cn(
          "admin-sidebar-subnav",
          isOpen ? "admin-sidebar-subnav--open" : "admin-sidebar-subnav--closed"
        )}
      >
        <div className="admin-sidebar-subnav-inner">
          {item.children?.map((child) => (
            <NavLink
              key={child.id}
              item={child}
              pathname={pathname}
              collapsed={false}
              subMenu
              onNavigate={onNavigate}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

export interface AdminSidebarNavProps {
  pathname: string;
  collapsed: boolean;
  onNavigate?: () => void;
  onRequestExpand?: () => void;
}

export function AdminSidebarNav({
  pathname,
  collapsed,
  onNavigate,
  onRequestExpand,
}: AdminSidebarNavProps) {
  const [mounted, setMounted] = useState(false);
  const [expandedGroupId, setExpandedGroupId] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    setExpandedGroupId(getActiveNavGroupId(pathname));
  }, [mounted, pathname]);

  if (!mounted) {
    return (
      <nav
        className="admin-sidebar-nav flex-1 overflow-y-auto overflow-x-hidden"
        aria-busy="true"
        aria-label="Loading navigation"
      >
        <div className="admin-sidebar-nav-list" />
      </nav>
    );
  }

  return (
    <nav className="admin-sidebar-nav flex-1 overflow-y-auto overflow-x-hidden">
      <div className="admin-sidebar-nav-list">
        {adminNavigation.map((item) => (
          <div key={item.id} className="admin-sidebar-nav-root">
            {item.children ? (
              <NavGroup
                item={item}
                pathname={pathname}
                collapsed={collapsed}
                isOpen={expandedGroupId === item.id}
                onToggle={() =>
                  setExpandedGroupId((current) => (current === item.id ? null : item.id))
                }
                onNavigate={onNavigate}
                onRequestExpand={onRequestExpand}
              />
            ) : (
              <NavLink
                item={item}
                pathname={pathname}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            )}
          </div>
        ))}
      </div>
    </nav>
  );
}