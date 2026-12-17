import Image from "next/image";
import type { ReactNode } from "react";
import { HiOutlineBolt, HiOutlineShieldCheck } from "react-icons/hi2";
import { brandConfig } from "@/config/appearance/brand.config";
import { assetsConfig } from "@/config/appearance/assets.config";
import { BrandLogo } from "@/components/shared/brand-logo";

interface AdminAuthShellProps {
  children: ReactNode;
  panelTagline?: string;
}

export function AdminAuthShell({
  children,
  panelTagline = "Screws, bolts & industrial hardware operations",
}: AdminAuthShellProps) {
  return (
    <div className="grid h-dvh max-h-dvh overflow-hidden bg-[var(--admin-auth-panel-bg)] lg:grid-cols-2">
      <aside className="relative hidden h-full overflow-hidden lg:block">
        <Image
          src={assetsConfig.adminAuthHero}
          alt=""
          fill
          priority
          className="scale-105 object-cover"
          sizes="50vw"
        />
        <div
          className="absolute inset-0 bg-gradient-to-br from-[var(--brand-primary)]/90 via-[#0a2a4a]/85 to-[#030a12]/95"
          aria-hidden
        />
        <div className="admin-auth-hero-shine absolute inset-0" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_0%,rgb(1_28_56_/_0.35)_100%)]"
          aria-hidden
        />

        <div className="relative flex h-full items-center justify-center px-[6%] py-[5%]">
          <div className="admin-auth-visual-card text-center">
            <div className="admin-auth-logo-stage mx-auto">
              <BrandLogo surface="light" size="lg" bare priority className="w-full justify-center" />
            </div>

            <div className="admin-auth-visual-rule mt-8" />

            <p className="mt-6 inline-flex items-center justify-center gap-2 text-xs font-bold uppercase tracking-[0.22em] text-[var(--brand-secondary)]">
              <HiOutlineBolt className="h-3.5 w-3.5" />
              Admin portal
            </p>

            <p className="mt-3 text-base font-medium leading-snug text-white sm:text-lg">{panelTagline}</p>

            <p className="mt-4 text-sm leading-relaxed text-white/60">{brandConfig.tagline}</p>

            <div className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-4 py-2 text-xs text-white/75">
              <HiOutlineShieldCheck className="h-4 w-4 shrink-0 text-[var(--brand-secondary)]" />
              Authorized personnel only
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-auth-form-panel relative flex h-full min-h-0 flex-col overflow-hidden">
        <div className="admin-auth-mobile-hero pointer-events-none absolute inset-0 z-0 lg:hidden" aria-hidden>
          <Image
            src={assetsConfig.adminAuthHero}
            alt=""
            fill
            priority
            className="scale-105 object-cover object-right"
            sizes="100vw"
          />
          <div className="admin-auth-mobile-hero-fade absolute inset-0" />
          <div className="admin-auth-mobile-hero-shine absolute inset-0" />
        </div>

        <div className="relative z-10 flex min-h-0 flex-1 items-center justify-center overflow-y-auto overscroll-contain px-[6%] py-[5%] sm:px-[7%] sm:py-[6%] lg:px-[8%] lg:py-[4%]">
          <div className="admin-auth-form-wrap my-auto w-full">{children}</div>
        </div>
      </div>
    </div>
  );
}