import Link from "next/link";
import { brandConfig } from "@/config/appearance/brand.config";
import { BrandLogo } from "@/components/shared/brand-logo";

export function WebsiteFooter() {
  return (
    <footer className="border-t border-[var(--website-border)] bg-[var(--brand-primary)] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-3 lg:px-8">
        <div>
          <BrandLogo surface="dark" size="md" />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-white/70">
            {brandConfig.shortDescription}
          </p>
        </div>
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-secondary)]">
            Fasteners
          </h3>
          <ul className="mt-4 space-y-2 text-sm text-white/75">
            {brandConfig.productCategories.map((item) => (
              <li key={item.title}>{item.title}</li>
            ))}
          </ul>
        </div>
        <div id="contact">
          <h3 className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-secondary)]">
            Operations
          </h3>
          <p className="mt-4 text-sm text-white/75">
            Procurement and supply coordination for industrial partners.
          </p>
          <Link
            href="/admin/login"
            className="mt-5 inline-flex text-sm font-medium text-[var(--brand-secondary)] underline-offset-4 hover:underline"
          >
            Authorized admin access
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 py-4 text-center text-xs text-white/50">
        © {brandConfig.copyrightYear} {brandConfig.companyName}. All rights reserved.
      </div>
    </footer>
  );
}