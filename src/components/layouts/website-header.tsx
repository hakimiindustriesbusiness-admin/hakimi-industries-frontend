import Link from "next/link";
import { HiOutlineArrowRight, HiOutlinePhone } from "react-icons/hi2";
import { BrandLogo } from "@/components/shared/brand-logo";

const navLinks = [
  { label: "Products", href: "#products" },
  { label: "Capabilities", href: "#capabilities" },
  { label: "Why Hakimi", href: "#why-hakimi" },
];

export function WebsiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[var(--brand-primary)]/95 text-white backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center">
          <BrandLogo surface="dark" size="sm" priority />
        </Link>

        <nav className="hidden items-center gap-8 md:flex" aria-label="Primary">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/80 transition hover:text-[var(--brand-secondary)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <a
            href="#contact"
            className="hidden items-center gap-2 rounded-full border border-white/15 px-4 py-2 text-sm text-white/90 transition hover:border-[var(--brand-secondary)] hover:text-white lg:inline-flex"
          >
            <HiOutlinePhone className="h-4 w-4 text-[var(--brand-secondary)]" />
            Enquire
          </a>
          <Link
            href="/admin/login"
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[var(--brand-secondary)] px-4 text-sm font-semibold text-[var(--brand-primary)] transition hover:brightness-105 sm:px-5"
          >
            Admin
            <HiOutlineArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}