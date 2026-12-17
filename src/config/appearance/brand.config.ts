export const brandConfig = {
  name: "Hakimi",
  companyName: "Hakimi Industries",
  tagline: "Precision fasteners. Industrial strength. Delivered at scale.",
  shortDescription:
    "Manufacturer and supplier of screws, bolts, nuts, washers, and custom industrial hardware for construction, fabrication, and OEM partners.",
  logo: {
    path: "/brand/hakimi-industries-logo.png",
    alt: "Hakimi Industries logo",
    /** Intrinsic asset dimensions (PNG source) */
    width: 1536,
    height: 1024,
  },
  /** Sidebar marks — swap paths in theme preset `admin.sidebarLogo` */
  adminSidebarLogo: {
    expanded: {
      path: "/brand/sidebar_open.png",
      alt: "Hakimi Industries",
      width: 2172,
      height: 724,
    },
    collapsed: {
      path: "/brand/sidebar_close.png",
      alt: "Hakimi Industries",
      width: 1024,
      height: 1024,
    },
  },
  favicon: "/favicon.ico",
  copyrightYear: 2026,
  productCategories: [
    {
      title: "Screws",
      description: "Machine, wood, self-tapping, and specialty drive formats for production and site work.",
    },
    {
      title: "Bolts & Studs",
      description: "High-tensile structural and precision bolts with compatible threading and finish options.",
    },
    {
      title: "Nuts & Washers",
      description: "Locking, hex, flange, and flat washers matched to your bill of materials.",
    },
    {
      title: "Custom Hardware",
      description: "Non-standard sizes, coatings, and bulk programs tailored to industrial workflows.",
    },
  ],
  pillars: [
    { title: "Quality assured", detail: "Material traceability and batch consistency for critical assemblies." },
    { title: "Scale ready", detail: "From pallet quantities to long-term supply agreements." },
    { title: "Partner focused", detail: "Responsive coordination for procurement and operations teams." },
  ],
} as const;

export type BrandLogoSurface = "light" | "dark";

export const brandLogoSizes = {
  sidebar: { display: "w-full max-w-full", padding: "p-1.5" },
  "2xs": { display: "w-[58%] max-w-full", padding: "p-1.5" },
  xs: { display: "w-[68%] max-w-full", padding: "p-2" },
  sm: { display: "w-[78%] max-w-full", padding: "p-2.5" },
  md: { display: "w-[85%] max-w-full", padding: "p-3" },
  lg: { display: "w-[90%] max-w-full", padding: "p-4" },
  xl: { display: "w-[92%] max-w-full", padding: "p-5" },
} as const;

export type BrandLogoSize = keyof typeof brandLogoSizes;