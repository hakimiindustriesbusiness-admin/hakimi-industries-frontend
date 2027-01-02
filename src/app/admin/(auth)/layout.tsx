import type { ReactNode } from "react";
import { ThemeProvider } from "@/providers/theme-provider";

export const instant = false;

export default function AdminAuthLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider scope="admin">
      <div className="h-dvh max-h-dvh overflow-hidden bg-[var(--admin-background)]">{children}</div>
    </ThemeProvider>
  );
}