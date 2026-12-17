"use client";

import { useCallback, useState, type ReactNode } from "react";
import { AdminSidebar } from "@/components/layouts/admin-sidebar";
import { AdminHeader } from "@/components/layouts/admin-header";

interface AdminShellProps {
  children: ReactNode;
  headerTitle?: string;
}

export function AdminShell({ children, headerTitle }: AdminShellProps) {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const handleRailToggle = useCallback(() => {
    setSidebarCollapsed((collapsed) => !collapsed);
  }, []);

  const handleMobileNavToggle = useCallback(() => {
    setMobileNavOpen((open) => !open);
  }, []);

  return (
    <div className="admin-app-shell flex min-h-dvh bg-[var(--admin-background)]">
      <AdminSidebar
        mobileOpen={mobileNavOpen}
        onMobileOpenChange={setMobileNavOpen}
        collapsed={sidebarCollapsed}
        onToggleCollapsed={handleRailToggle}
      />

      <div className="admin-app-main-column flex min-w-0 flex-1 flex-col">
        <AdminHeader
          title={headerTitle}
          mobileNavOpen={mobileNavOpen}
          onMobileNavToggle={handleMobileNavToggle}
        />
        <main className="admin-app-main flex-1">
          {children}
        </main>
      </div>
    </div>
  );
}