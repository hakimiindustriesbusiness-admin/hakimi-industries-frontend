import type { IconType } from "react-icons";
import {
  HiOutlineBolt,
  HiOutlineBuildingOffice2,
  HiOutlineCog6Tooth,
  HiOutlineStopCircle,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";
import {
  websiteChromeConfig,
  websiteChromeMainNav,
  type WebsiteChromeIconLine,
  type WebsiteChromeNavLink,
} from "@/config/website/website-chrome.config";

export type { WebsiteChromeIconLine as WebsiteIconLine, WebsiteChromeNavLink as WebsiteNavLink };
export { websiteChromeConfig, websiteChromeMainNav };

export type WebsiteProductSubcategory = {
  label: string;
  slug: string;
};

export type WebsiteProductCategory = {
  label: string;
  slug: string;
  icon: IconType;
  subcategories: WebsiteProductSubcategory[];
};

export function websiteProductCategoryHref(slug: string) {
  return `/products/${slug}`;
}

export function websiteProductSubcategoryHref(categorySlug: string, subcategorySlug: string) {
  return `/products/${categorySlug}/${subcategorySlug}`;
}

export const websiteProductCatalog: WebsiteProductCategory[] = [
  {
    label: "Screws",
    slug: "screws",
    icon: HiOutlineWrenchScrewdriver,
    subcategories: [
      { label: "Machine screws", slug: "machine-screws" },
      { label: "Wood screws", slug: "wood-screws" },
      { label: "Self-tapping screws", slug: "self-tapping-screws" },
      { label: "Drywall screws", slug: "drywall-screws" },
    ],
  },
  {
    label: "Bolts",
    slug: "bolts",
    icon: HiOutlineBolt,
    subcategories: [
      { label: "Hex bolts", slug: "hex-bolts" },
      { label: "Carriage bolts", slug: "carriage-bolts" },
      { label: "Stud bolts", slug: "stud-bolts" },
      { label: "Foundation bolts", slug: "foundation-bolts" },
    ],
  },
  {
    label: "Nuts",
    slug: "nuts",
    icon: HiOutlineCog6Tooth,
    subcategories: [
      { label: "Hex nuts", slug: "hex-nuts" },
      { label: "Lock nuts", slug: "lock-nuts" },
      { label: "Flange nuts", slug: "flange-nuts" },
      { label: "Cap nuts", slug: "cap-nuts" },
    ],
  },
  {
    label: "Washers",
    slug: "washers",
    icon: HiOutlineStopCircle,
    subcategories: [
      { label: "Flat washers", slug: "flat-washers" },
      { label: "Spring washers", slug: "spring-washers" },
      { label: "Lock washers", slug: "lock-washers" },
      { label: "Fender washers", slug: "fender-washers" },
    ],
  },
  {
    label: "Anchors",
    slug: "anchors",
    icon: HiOutlineBuildingOffice2,
    subcategories: [
      { label: "Wedge anchors", slug: "wedge-anchors" },
      { label: "Drop-in anchors", slug: "drop-in-anchors" },
      { label: "Sleeve anchors", slug: "sleeve-anchors" },
      { label: "Chemical anchors", slug: "chemical-anchors" },
    ],
  },
];

export const websiteSiteConfig = {
  ...websiteChromeConfig,
  phoneDisplay: "+91 95101 44068",
  phoneTel: "+919510144068",
  social: {
    instagram: {
      url: "https://www.instagram.com/hakimiindustries/",
      handle: "@hakimiindustries",
    },
    facebook: {
      url: "https://www.facebook.com/hakimiindustries",
      handle: "Hakimi Industries",
    },
    youtube: {
      url: "https://www.youtube.com/",
      handle: "YouTube",
    },
    twitter: {
      url: "https://x.com/",
      handle: "X (Twitter)",
    },
  },
} as const;

/** @deprecated Use `websiteChromeMainNav` or `websiteSiteConfig` via chrome config */
export const websiteMainNav = websiteChromeMainNav;

/** @deprecated Use `websiteChromeConfig.headerCta.href` */
export const websiteEnquireHref = websiteChromeConfig.headerCta.href;

export function findWebsiteProductCategory(categorySlug: string) {
  return websiteProductCatalog.find((category) => category.slug === categorySlug);
}

export function findWebsiteProductSubcategory(categorySlug: string, subcategorySlug: string) {
  const category = findWebsiteProductCategory(categorySlug);
  if (!category) return null;
  const subcategory = category.subcategories.find((item) => item.slug === subcategorySlug);
  if (!subcategory) return null;
  return { category, subcategory };
}