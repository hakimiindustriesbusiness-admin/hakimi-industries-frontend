"use client";

import { useState, type ReactNode } from "react";
import { AdminModal } from "@/components/shared/admin-modal";
import { cn } from "@/lib/utils/cn";

interface AdminViewImagePreviewProps {
  src: string | null | undefined;
  alt: string;
  children: ReactNode;
  className?: string;
  modalTitle?: string;
}

/** Click-to-enlarge image for admin record view screens (modal includes close control). */
export function AdminViewImagePreview({
  src,
  alt,
  children,
  className,
  modalTitle,
}: AdminViewImagePreviewProps) {
  const [open, setOpen] = useState(false);
  const resolvedSrc = src?.trim() || null;

  if (!resolvedSrc) {
    return <>{children}</>;
  }

  const label = alt.trim() || "Image";

  return (
    <>
      <button
        type="button"
        className={cn("admin-view-image-preview-trigger", className)}
        onClick={() => setOpen(true)}
        aria-label={`View full size: ${label}`}
      >
        {children}
      </button>
      <AdminModal
        open={open}
        onOpenChange={setOpen}
        title={modalTitle?.trim() || label}
        size="lg"
        panelClassName="admin-view-image-preview-modal"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- full-size admin preview (S3/CDN) */}
        <img src={resolvedSrc} alt={label} className="admin-view-image-preview-modal-image" />
      </AdminModal>
    </>
  );
}