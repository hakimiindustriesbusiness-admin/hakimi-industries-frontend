"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { IconType } from "react-icons";
import {
  HiOutlineBolt,
  HiOutlineBuildingOffice2,
  HiOutlineChatBubbleLeftRight,
  HiOutlineCog6Tooth,
  HiOutlineHome,
  HiOutlineInformationCircle,
  HiOutlineNewspaper,
  HiOutlineShoppingBag,
  HiOutlineStopCircle,
  HiOutlineWrenchScrewdriver,
} from "react-icons/hi2";
import { websiteNavIsActive } from "@/lib/utils/website-nav-is-active";
import { cn } from "@/lib/utils/cn";

/** Icon keys for footer nav links (resolved on the client — do not pass icon components from Server Components). */
export type FooterNavIconId =
  | "/"
  | "/about"
  | "/blogs"
  | "/products"
  | "/contact"
  | "screws"
  | "bolts"
  | "nuts"
  | "washers"
  | "anchors";

const FOOTER_NAV_ICONS: Record<FooterNavIconId, IconType> = {
  "/": HiOutlineHome,
  "/about": HiOutlineInformationCircle,
  "/blogs": HiOutlineNewspaper,
  "/products": HiOutlineShoppingBag,
  "/contact": HiOutlineChatBubbleLeftRight,
  screws: HiOutlineWrenchScrewdriver,
  bolts: HiOutlineBolt,
  nuts: HiOutlineCog6Tooth,
  washers: HiOutlineStopCircle,
  anchors: HiOutlineBuildingOffice2,
};

interface FooterNavLinkProps {
  href: string;
  iconId: FooterNavIconId;
  children: ReactNode;
}

export function FooterNavLink({ href, iconId, children }: FooterNavLinkProps) {
  const pathname = usePathname();
  const active = websiteNavIsActive(pathname, href);
  const Icon = FOOTER_NAV_ICONS[iconId];

  return (
    <Link
      href={href}
      className={cn("website-site-footer__nav-link", active && "website-site-footer__nav-link--active")}
      aria-current={active ? "page" : undefined}
    >
      <Icon className="website-site-footer__nav-link-icon" aria-hidden />
      <span className="website-site-footer__nav-link-text">{children}</span>
    </Link>
  );
}