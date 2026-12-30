import type { ReactNode } from "react";
import { ThemeProvider } from "@/providers/theme-provider";
import { SiteFooter } from "@/components/website/site-footer";
import { WebsiteSiteChrome } from "@/components/website/chrome";

interface WebsiteShellProps {
  children: ReactNode;
  /** Set false only for special full-bleed pages that provide their own chrome. */
  showHeader?: boolean;
  showFooter?: boolean;
}

/**
 * Shared public website frame: theme scope, header, main, footer.
 */
export function WebsiteShell({
  children,
  showHeader = true,
  showFooter = true,
}: WebsiteShellProps) {
  return (
    <ThemeProvider scope="website">
      <div
        id="website-page-top"
        className="website-root flex min-h-dvh flex-col bg-[var(--website-background)] text-[var(--website-foreground)]"
      >
        {showHeader ? <WebsiteSiteChrome /> : null}
        <main className="website-main flex-1">{children}</main>
        {showFooter ? <SiteFooter /> : null}
      </div>
    </ThemeProvider>
  );
}