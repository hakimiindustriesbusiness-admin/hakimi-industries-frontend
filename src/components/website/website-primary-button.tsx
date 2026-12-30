import Link from "next/link";
import type { ReactNode } from "react";
import { HiOutlineArrowRight } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

export type WebsitePrimaryButtonProps = {
  href?: string;
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
  /** Show arrow in circle badge (default true) */
  showArrow?: boolean;
};

export function WebsitePrimaryButton({
  href,
  children,
  className,
  onClick,
  showArrow = true,
}: WebsitePrimaryButtonProps) {
  const content = (
    <>
      <span className="website-primary-btn__label">{children}</span>
      {showArrow ? (
        <span className="website-primary-btn__icon-badge" aria-hidden>
          <HiOutlineArrowRight className="website-primary-btn__icon" />
        </span>
      ) : null}
    </>
  );

  const classes = cn("website-primary-btn", className);

  if (href) {
    return (
      <Link href={href} className={classes} onClick={onClick}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={classes} onClick={onClick}>
      {content}
    </button>
  );
}