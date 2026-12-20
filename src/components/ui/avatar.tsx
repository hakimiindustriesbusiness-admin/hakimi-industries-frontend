"use client";

import { useState } from "react";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import { cn } from "@/lib/utils/cn";

interface AvatarProps {
  src?: string | null;
  /** S3 object key — used to rebuild the public URL when `src` is missing or invalid. */
  objectKey?: string | null;
  alt: string;
  initials?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizeClasses = {
  sm: "h-8 w-8 min-h-8 min-w-8 text-xs",
  md: "h-10 w-10 min-h-10 min-w-10 text-sm",
  lg: "h-12 w-12 min-h-12 min-w-12 text-base",
};

function resolveAvatarSrc(src?: string | null, objectKey?: string | null): string | null {
  if (objectKey) {
    const resolved = resolveMediaDisplayUrl({ key: objectKey, url: src });
    return resolved || null;
  }
  if (src?.trim()) {
    return src.trim();
  }
  return null;
}

export function Avatar({
  src,
  objectKey,
  alt,
  initials,
  className,
  size = "md",
}: AvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const resolvedSrc = resolveAvatarSrc(src, objectKey);
  const showImage = Boolean(resolvedSrc) && !imageFailed;

  if (showImage && resolvedSrc) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- direct S3/CDN URLs; avoids broken `/_next/image` proxy
      <img
        src={resolvedSrc}
        alt={alt}
        className={cn(
          "shrink-0 rounded-full object-cover bg-[var(--admin-muted-surface)]",
          sizeClasses[size],
          className
        )}
        onError={() => setImageFailed(true)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-[var(--brand-primary)] font-semibold text-white",
        sizeClasses[size],
        className
      )}
      aria-hidden={!!initials}
      title={alt}
    >
      {initials ?? "?"}
    </span>
  );
}