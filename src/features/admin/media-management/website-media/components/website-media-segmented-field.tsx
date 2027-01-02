"use client";

import type { ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface WebsiteMediaSegmentedFieldProps {
  label: string;
  children: ReactNode;
  /** `compact` matches Device layout / Display type; `screen` is full-width (Desktop / Mobile row). */
  variant?: "compact" | "screen";
  className?: string;
}

export function WebsiteMediaSegmentedField({
  label,
  children,
  variant = "compact",
  className,
}: WebsiteMediaSegmentedFieldProps) {
  return (
    <div
      className={cn(
        "admin-website-media-field",
        variant === "screen" ? "admin-website-media-field--screen" : "admin-website-media-field--compact",
        className
      )}
    >
      <span className="admin-website-media-layout-field-label">{label}</span>
      {children}
    </div>
  );
}