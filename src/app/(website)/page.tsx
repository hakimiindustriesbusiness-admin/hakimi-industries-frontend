import Link from "next/link";
import {
  HiOutlineArrowRight,
  HiOutlineBeaker,
  HiOutlineBolt,
  HiOutlineBuildingOffice2,
  HiOutlineCheckBadge,
  HiOutlineCog6Tooth,
  HiOutlineShieldCheck,
  HiOutlineTruck,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";
import { brandConfig } from "@/config/appearance/brand.config";
import { BrandLogo } from "@/components/shared/brand-logo";

const categoryIcons = [
  HiOutlineWrenchScrewdriver,
  HiOutlineBolt,
  HiOutlineCog6Tooth,
  HiOutlineBeaker,
] as const;

const pillarIcons = [HiOutlineShieldCheck, HiOutlineTruck, HiOutlineBuildingOffice2] as const;

export default function WebsiteHomePage() {
  return (
    <>
      <section className="website-hero-gradient relative overflow-hidden text-white">
        <div className="website-grid-pattern absolute inset-0 opacity-40" aria-hidden />
        <div className="absolute -right-24 top-20 h-72 w-72 rounded-full bg-[var(--brand-secondary)]/10 blur-3xl" aria-hidden />
        <div className="absolute -left-16 bottom-0 h-56 w-56 rounded-full bg-white/5 blur-2xl" aria-hidden />

        <div className="relative mx-auto grid max-w-7xl gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8 lg:py-24">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--brand-secondary)]">
              <HiOutlineBolt className="h-4 w-4" />
              Industrial Fasteners
            </p>
            <div className="website-gold-rule mt-6" />
            <h1 className="mt-6 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-[3.25rem]">
              Screws, bolts &amp; hardware built for demanding industry.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-white/75">
              {brandConfig.tagline} {brandConfig.shortDescription}
            </p>
            <div className="mt-10 flex flex-wrap gap-4">
              <a
                href="#products"
                className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--brand-secondary)] px-6 text-sm font-semibold text-[var(--brand-primary)] transition hover:brightness-105"
              >
                Explore products
                <HiOutlineArrowRight className="h-4 w-4" />
              </a>
              <a
                href="#contact"
                className="inline-flex h-12 items-center rounded-full border border-white/25 px-6 text-sm font-medium text-white transition hover:border-[var(--brand-secondary)] hover:text-[var(--brand-secondary)]"
              >
                Request supply enquiry
              </a>
            </div>
            <ul className="mt-12 flex flex-wrap gap-6 text-sm text-white/70">
              {["ISO-minded quality", "Bulk & OEM programs", "Nationwide dispatch"].map((item) => (
                <li key={item} className="flex items-center gap-2">
                  <HiOutlineCheckBadge className="h-5 w-5 text-[var(--brand-secondary)]" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative">
            <div className="rounded-[var(--radius-xl)] border border-white/10 bg-white/5 p-6 shadow-[var(--shadow-soft)] backdrop-blur-sm sm:p-8">
              <div className="rounded-[var(--radius-lg)] bg-white p-6 sm:p-8">
                <BrandLogo surface="light" size="xl" bare className="mx-auto justify-center" priority />
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-center sm:gap-4">
                {[
                  { label: "Core line", value: "Screws" },
                  { label: "Structural", value: "Bolts" },
                  { label: "Programs", value: "OEM" },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-[var(--radius-md)] border border-white/10 bg-[var(--brand-primary)]/40 px-2 py-4 sm:px-3"
                  >
                    <p className="text-base font-semibold text-[var(--brand-secondary)] sm:text-lg">
                      {stat.value}
                    </p>
                    <p className="mt-1 text-[10px] uppercase tracking-wide text-white/60 sm:text-xs">
                      {stat.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="products" className="bg-[var(--website-background)] py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-secondary)]">
              Product lines
            </p>
            <div className="website-gold-rule mt-4 bg-[var(--brand-secondary)]" />
            <h2 className="mt-4 text-3xl font-semibold text-[var(--brand-primary)] sm:text-4xl">
              Fastening solutions for fabrication, construction &amp; OEM.
            </h2>
          </div>

          <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {brandConfig.productCategories.map((category, index) => {
              const Icon = categoryIcons[index] ?? HiOutlineBolt;
              return (
                <article
                  key={category.title}
                  className="group relative overflow-hidden rounded-[var(--radius-xl)] border border-[var(--website-border)] bg-[var(--website-surface)] p-6 shadow-[var(--shadow-card)] transition hover:-translate-y-1 hover:border-[var(--brand-secondary)]/40"
                >
                  <div className="absolute right-0 top-0 h-24 w-24 translate-x-8 -translate-y-8 rounded-full bg-[var(--brand-secondary)]/10 transition group-hover:bg-[var(--brand-secondary)]/20" />
                  <Icon className="relative h-8 w-8 text-[var(--brand-secondary)]" />
                  <h3 className="relative mt-5 text-lg font-semibold text-[var(--brand-primary)]">
                    {category.title}
                  </h3>
                  <p className="relative mt-2 text-sm leading-relaxed text-[var(--website-muted)]">
                    {category.description}
                  </p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section id="capabilities" className="border-y border-[var(--website-border)] bg-[var(--website-section-alt)] py-20">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-2 lg:items-center lg:px-8">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-secondary)]">
              Manufacturing focus
            </p>
            <div className="website-gold-rule mt-4 bg-[var(--brand-secondary)]" />
            <h2 className="mt-4 text-3xl font-semibold text-[var(--brand-primary)]">
              Engineered for torque, tension, and real-world assembly lines.
            </h2>
            <p className="mt-4 text-[var(--website-muted)] leading-relaxed">
              Whether you are sourcing standard hex bolts for structural work or configuring recurring
              screw programs for production, Hakimi Industries aligns material grades, finishes, and
              packaging with how your teams actually work on the floor.
            </p>
            <ul className="mt-8 space-y-4">
              {[
                "Carbon & alloy steel fasteners with defined mechanical properties",
                "Coating and finish coordination for corrosion-sensitive environments",
                "Palletized bulk shipments and recurring replenishment planning",
              ].map((line) => (
                <li key={line} className="flex gap-3 text-sm text-[var(--website-foreground)]">
                  <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-[var(--brand-secondary)]" />
                  {line}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[var(--radius-xl)] border border-[var(--website-border)] bg-[var(--website-surface)] p-8 shadow-[var(--shadow-card)]">
            <div className="grid gap-4 sm:grid-cols-2">
              {["Milling & threading", "Heat treatment", "QA sampling", "Logistics"].map((step, i) => (
                <div
                  key={step}
                  className="rounded-[var(--radius-lg)] bg-[var(--brand-primary)] px-4 py-5 text-white"
                  style={{ opacity: 1 - i * 0.05 }}
                >
                  <p className="text-xs uppercase tracking-widest text-[var(--brand-secondary)]">
                    Step {i + 1}
                  </p>
                  <p className="mt-2 font-medium">{step}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="why-hakimi" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--brand-secondary)]">
              Why Hakimi
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-[var(--brand-primary)]">
              A classic industrial partner with a modern supply chain mindset.
            </h2>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {brandConfig.pillars.map((pillar, index) => {
              const Icon = pillarIcons[index] ?? HiOutlineShieldCheck;
              return (
                <article
                  key={pillar.title}
                  className="rounded-[var(--radius-xl)] border border-[var(--website-border)] bg-[var(--website-surface)] p-8 text-center shadow-[var(--shadow-soft)]"
                >
                  <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-primary)] text-[var(--brand-secondary)]">
                    <Icon className="h-7 w-7" />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-[var(--brand-primary)]">{pillar.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--website-muted)]">{pillar.detail}</p>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="website-hero-gradient py-16 text-white">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 px-4 text-center sm:px-6 lg:flex-row lg:text-left lg:px-8">
          <div>
            <h2 className="text-2xl font-semibold sm:text-3xl">Ready to line up your next fasteners program?</h2>
            <p className="mt-2 max-w-xl text-white/75">
              Partner with Hakimi Industries for screws, bolts, and industrial hardware—with
              operations managed through our secure admin platform.
            </p>
          </div>
          <Link
            href="/admin/login"
            className="inline-flex h-12 shrink-0 items-center gap-2 rounded-full bg-[var(--brand-secondary)] px-8 text-sm font-semibold text-[var(--brand-primary)] transition hover:brightness-105"
          >
            Admin portal
            <HiOutlineArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </>
  );
}