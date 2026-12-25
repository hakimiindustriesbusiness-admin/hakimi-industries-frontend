"use client";

import { HiOutlineUser } from "react-icons/hi2";
import { AdminViewImagePreview } from "@/components/shared/admin-view-image-preview";
import { resolveProfileImageSrc } from "@/lib/utils/media-url";
import type { UserProfileImage } from "@/features/admin/auth/types/auth.types";
import { cn } from "@/lib/utils/cn";

export type AdminProfilePhotoVariant = "view" | "compact" | "hero";

interface AdminProfilePhotoProps {
  profileImage?: UserProfileImage | null;
  /** Used when profileImage is missing (view screens). */
  emptyLabel?: string;
  variant?: AdminProfilePhotoVariant;
  /** When true (default on view), clicking the photo opens a full-size preview modal. */
  previewable?: boolean;
  className?: string;
}

export function AdminProfilePhoto({
  profileImage,
  emptyLabel = "No photo",
  variant = "view",
  previewable,
  className,
}: AdminProfilePhotoProps) {
  const src = resolveProfileImageSrc(profileImage);
  const allowPreview = previewable ?? variant === "view";

  const frame = (
    <div className="admin-profile-photo-frame">
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element -- S3 / CDN URLs
        <img src={src} alt="" className="admin-profile-photo-image" />
      ) : (
        <div className="admin-profile-photo-empty" aria-hidden>
          <HiOutlineUser className="admin-profile-photo-empty-icon" />
        </div>
      )}
    </div>
  );

  return (
    <div
      className={cn(
        "admin-profile-photo",
        variant === "view" && "admin-profile-photo--view",
        variant === "compact" && "admin-profile-photo--compact",
        variant === "hero" && "admin-profile-photo--hero",
        className
      )}
    >
      {src && allowPreview ? (
        <AdminViewImagePreview src={src} alt="Profile photo" modalTitle="Profile photo">
          {frame}
        </AdminViewImagePreview>
      ) : (
        frame
      )}
      {!src && emptyLabel ? (
        <p className="admin-profile-photo-empty-label">{emptyLabel}</p>
      ) : null}
    </div>
  );
}