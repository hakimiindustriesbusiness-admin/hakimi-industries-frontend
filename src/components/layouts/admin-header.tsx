"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  HiOutlineArrowRightOnRectangle,
  HiOutlineChevronDown,
  HiOutlineUserCircle,
} from "react-icons/hi2";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { BrandLogo } from "@/components/shared/brand-logo";
import { getUserDisplayName, getUserInitials } from "@/lib/auth/auth-helpers";
import { useAuthStore } from "@/stores/auth-store";
import { useLogout } from "@/features/admin/auth/hooks/use-logout";
import { adminRoutes } from "@/config/admin-routes.config";
import { AdminNavMenuTrigger } from "@/components/layouts/admin-nav-menu-trigger";
import { cn } from "@/lib/utils/cn";

interface AdminHeaderProps {
  title?: string;
  mobileNavOpen?: boolean;
  onMobileNavToggle?: () => void;
}

export function AdminHeader({ title, mobileNavOpen, onMobileNavToggle }: AdminHeaderProps) {
  const user = useAuthStore((s) => s.user);
  const [menuOpen, setMenuOpen] = useState(false);
  const logout = useLogout();
  const router = useRouter();

  const displayName = user ? getUserDisplayName(user.firstName, user.lastName) : "Account";

  return (
    <header className="admin-top-bar z-30 flex h-[var(--admin-header-height)] shrink-0 items-center justify-between gap-3 px-4 sm:px-5 lg:px-[5%]">
      <div className="admin-header-leading flex min-w-0 flex-1 items-center gap-3 lg:hidden">
        <AdminNavMenuTrigger
          open={Boolean(mobileNavOpen)}
          onToggle={() => onMobileNavToggle?.()}
        />
        <Link href={adminRoutes.overview} className="admin-header-logo min-w-0 flex-1">
          <BrandLogo
            surface="light"
            variant="default"
            size="sm"
            bare
            priority
            className="justify-start"
          />
        </Link>
        {title && (
          <p className="admin-mobile-header-title min-w-0 truncate sm:max-w-[42%]">{title}</p>
        )}
      </div>

      <div className="hidden min-w-0 flex-1 lg:block">
        {title && <h2 className="admin-top-bar-title truncate">{title}</h2>}
      </div>

      <DropdownMenu
        open={menuOpen}
        onOpenChange={setMenuOpen}
        panelClassName="admin-account-menu-panel"
        trigger={
          <button
            type="button"
            className={cn(
              "admin-user-trigger inline-flex",
              menuOpen && "admin-user-trigger--open"
            )}
            aria-haspopup="menu"
            aria-expanded={menuOpen}
            aria-label="Account menu"
          >
            <Avatar
              src={user?.profileImage?.url}
              objectKey={user?.profileImage?.key}
              alt={displayName}
              initials={user ? getUserInitials(user.firstName, user.lastName) : "?"}
              size="sm"
            />
            <span className="admin-user-trigger-text hidden min-w-0 lg:flex">
              <span className="admin-user-trigger-name truncate">{displayName}</span>
              {user?.role?.name && (
                <span className="admin-user-trigger-role truncate">{user.role.name}</span>
              )}
            </span>
            <HiOutlineChevronDown
              className={cn(
                "admin-user-trigger-chevron h-4 w-4 shrink-0 transition-transform",
                menuOpen && "rotate-180"
              )}
              aria-hidden
            />
          </button>
        }
      >
        <div className="admin-account-menu-header">
          <p className="admin-account-menu-name">{displayName}</p>
          {user?.email && <p className="admin-account-menu-email">{user.email}</p>}
          {user?.role?.name && (
            <Badge variant="gold" className="mt-2">
              {user.role.name}
            </Badge>
          )}
        </div>
        <div className="admin-account-menu-actions">
          <DropdownMenuItem
            className="admin-account-menu-item"
            icon={<HiOutlineUserCircle className="admin-account-menu-item-icon" aria-hidden />}
            onClick={() => {
              setMenuOpen(false);
              router.push(adminRoutes.myProfile);
            }}
          >
            My profile
          </DropdownMenuItem>
          <DropdownMenuItem
            className="admin-account-menu-item"
            destructive
            icon={<HiOutlineArrowRightOnRectangle className="admin-account-menu-item-icon" aria-hidden />}
            onClick={() => {
              setMenuOpen(false);
              logout.mutate();
            }}
          >
            Log out
          </DropdownMenuItem>
        </div>
      </DropdownMenu>
    </header>
  );
}