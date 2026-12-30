import { WebsitePrimaryButton } from "@/components/website/website-primary-button";
import { websiteChromeConfig } from "@/config/website/website-chrome.config";
import { cn } from "@/lib/utils/cn";

interface SiteHeaderCtaProps {
  className?: string;
  onClick?: () => void;
}

/** Header instance of the shared website primary CTA. */
export function SiteHeaderCta({ className, onClick }: SiteHeaderCtaProps) {
  const { headerCta } = websiteChromeConfig;

  return (
    <WebsitePrimaryButton
      href={headerCta.href}
      className={cn(className)}
      onClick={onClick}
    >
      {headerCta.label}
    </WebsitePrimaryButton>
  );
}