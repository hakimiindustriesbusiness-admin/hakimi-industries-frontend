"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { websiteFooterConfig } from "@/config/website/website-footer.config";
import { websiteNavIsActive } from "@/lib/utils/website-nav-is-active";
import { cn } from "@/lib/utils/cn";

const legalLinks = [
  { href: websiteFooterConfig.legal.privacyHref, label: "Privacy Policy" },
  { href: websiteFooterConfig.legal.termsHref, label: "Terms & Conditions" },
] as const;

export function FooterLegalNav() {
  const pathname = usePathname();

  return (
    <nav className="website-site-footer__legal-nav" aria-label="Legal">
      {legalLinks.map(({ href, label }) => {
        const active = websiteNavIsActive(pathname, href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "website-site-footer__legal-link",
              active && "website-site-footer__legal-link--active"
            )}
            aria-current={active ? "page" : undefined}
          >
            <span className="website-site-footer__nav-link-text">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}