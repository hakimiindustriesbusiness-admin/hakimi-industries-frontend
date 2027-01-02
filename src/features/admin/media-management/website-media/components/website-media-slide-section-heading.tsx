"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface WebsiteMediaSlideSectionHeadingProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  className?: string;
}

export function WebsiteMediaSlideSectionHeading({
  title,
  description,
  actions,
  className,
}: WebsiteMediaSlideSectionHeadingProps) {
  return (
    <header className={cn("admin-website-media-slide-section-heading", className)}>
      <div className="admin-website-media-slide-section-heading__main">
        <h4 className="admin-website-media-slide-section-heading__title">{title}</h4>
        {description ? (
          <p className="admin-website-media-slide-section-heading__desc">{description}</p>
        ) : null}
      </div>
      {actions ? (
        <div className="admin-website-media-slide-section-heading__actions">{actions}</div>
      ) : null}
    </header>
  );
}