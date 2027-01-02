/**
 * Public website header chrome (top bar + main navigation).
 * Approved layout and copy — change only when the user explicitly requests a chrome update.
 */
import type { IconType } from "react-icons";
import {
  HiOutlineBolt,
  HiOutlineCheckBadge,
  HiOutlineShieldCheck,
  HiOutlineSparkles,
  HiOutlineTruck,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";

export type WebsiteChromeIconLine = {
  text: string;
  icon: IconType;
};

export type WebsiteChromeNavLink = {
  label: string;
  href: string;
};

export const websiteChromeConfig = {
  tagline: {
    text: "Precision fasteners. Industrial strength. Delivered at scale.",
    icon: HiOutlineSparkles,
  },
  topBarMessages: [
    {
      text: "Precision in every fastener.",
      icon: HiOutlineCheckBadge,
    },
    {
      text: "Screws & bolts for tough jobs.",
      icon: HiOutlineWrenchScrewdriver,
    },
    {
      text: "Bulk supply. Reliable dispatch.",
      icon: HiOutlineTruck,
    },
    {
      text: "OEM & site programmes welcome.",
      icon: HiOutlineBolt,
    },
    {
      text: "Quality you can spec with confidence.",
      icon: HiOutlineShieldCheck,
    },
  ] satisfies WebsiteChromeIconLine[],
  whatsapp: {
    waId: "919510144068",
    label: "+91 95101 44068",
  },
  headerLogo: {
    path: "/brand/hakimi-industries-logo.png",
    alt: "Hakimi Industries",
    width: 1536,
    height: 1024,
  },
  headerCta: {
    label: "Request a Quote",
    href: "/contact",
  },
} as const;

export const websiteChromeMainNav: WebsiteChromeNavLink[] = [
  { label: "Home", href: "/" },
  { label: "Products", href: "/products" },
  { label: "Blogs", href: "/blogs" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];