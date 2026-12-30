import { Suspense } from "react";
import { SiteMainNav } from "@/components/website/site-main-nav";
import { SiteMainNavFallback } from "@/components/website/site-main-nav-fallback";
import { SiteTopBar } from "@/components/website/site-top-bar";

/**
 * Canonical public-site chrome: top bar (marquee + WhatsApp) and main navigation.
 * Use via `WebsiteShell` or import `WebsiteSiteChrome` from `@/components/website/chrome`.
 * Do not extend or restyle here — this module is complete.
 */
export function WebsiteSiteChrome() {
  return (
    <header className="website-site-header">
      <SiteTopBar />
      <Suspense fallback={<SiteMainNavFallback />}>
        <SiteMainNav />
      </Suspense>
    </header>
  );
}