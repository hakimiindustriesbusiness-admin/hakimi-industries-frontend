import type { ReactNode } from "react";
import { ThemeProvider } from "@/providers/theme-provider";
import { WebsiteHeader } from "@/components/layouts/website-header";
import { WebsiteFooter } from "@/components/layouts/website-footer";

export default function WebsiteLayout({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider scope="website">
      <div className="flex min-h-dvh flex-col bg-[var(--website-background)] text-[var(--website-foreground)]">
        <WebsiteHeader />
        <main className="flex-1">{children}</main>
        <WebsiteFooter />
      </div>
    </ThemeProvider>
  );
}