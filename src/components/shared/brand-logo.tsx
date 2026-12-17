import Image from "next/image";
import { cn } from "@/lib/utils/cn";
import {
  brandConfig,
  brandLogoSizes,
  type BrandLogoSize,
  type BrandLogoSurface,
} from "@/config/appearance/brand.config";

export type BrandLogoVariant = "default" | "sidebar";

interface BrandLogoProps {
  surface?: BrandLogoSurface;
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  className?: string;
  priority?: boolean;
  bare?: boolean;
  /** Pick expanded vs collapsed mark when `variant` is `sidebar` */
  sidebarCollapsed?: boolean;
}

function resolveLogoAsset(variant: BrandLogoVariant, sidebarCollapsed: boolean) {
  if (variant === "sidebar") {
    return sidebarCollapsed
      ? brandConfig.adminSidebarLogo.collapsed
      : brandConfig.adminSidebarLogo.expanded;
  }
  return brandConfig.logo;
}

export function BrandLogo({
  surface = "light",
  variant = "default",
  size = "md",
  className,
  priority = false,
  bare = false,
  sidebarCollapsed = false,
}: BrandLogoProps) {
  const sizeConfig = brandLogoSizes[size];
  const asset = resolveLogoAsset(variant, sidebarCollapsed);

  const image = (
    <Image
      src={asset.path}
      alt={asset.alt}
      width={asset.width}
      height={asset.height}
      priority={priority}
      sizes={variant === "sidebar" ? "min(100vw, 17rem)" : undefined}
      className={cn(
        "h-auto w-full object-contain",
        variant === "sidebar" && "admin-sidebar-logo-img",
        variant === "sidebar" && !sidebarCollapsed && "object-left",
        variant === "sidebar" && sidebarCollapsed && "object-center",
        sizeConfig.display
      )}
    />
  );

  if (surface === "light" || bare) {
    return <div className={cn("inline-flex shrink-0", className)}>{image}</div>;
  }

  return (
    <div
      className={cn(
        "inline-flex shrink-0 rounded-2xl border border-white/20 bg-white shadow-[0_16px_40px_-12px_rgb(0_0_0_/_0.45)]",
        sizeConfig.padding,
        className
      )}
    >
      {image}
    </div>
  );
}