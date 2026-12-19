import type { ReactNode } from "react";
import { ThemeProvider } from "@/providers/theme-provider";
import { AuthGuard } from "@/features/admin/auth/components/auth-guard";
import { AdminShell } from "@/components/layouts/admin-shell";

/** Auth and client data can block; opt out of instant-navigation validation for this tree. */
export const instant = false;

export default function AdminProtectedLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider scope="admin">
      <AuthGuard requireFullSession>
        <AdminShell>{children}</AdminShell>
      </AuthGuard>
    </ThemeProvider>
  );
}