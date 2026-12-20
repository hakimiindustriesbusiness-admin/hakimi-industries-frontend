import type { UserProfileImage } from "@/features/admin/auth/types/auth.types";

function mediaPublicBaseUrl(): string | null {
  const base = process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_URL?.trim();
  return base ? base.replace(/\/$/, "") : null;
}

/** Public URL for an object key returned from media upload / user profileImageKey. */
export function buildMediaPublicUrl(objectKey: string): string {
  const base = mediaPublicBaseUrl();
  if (base) {
    const encodedKey = objectKey
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");
    return `${base}/${encodedKey}`;
  }
  return objectKey;
}

export function resolveMediaDisplayUrl(media: { key: string; url?: string | null }): string {
  const rawUrl = media.url?.trim();
  if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }
  if (rawUrl?.startsWith("/")) {
    return rawUrl;
  }
  if (media.key) {
    return buildMediaPublicUrl(media.key);
  }
  return rawUrl ?? "";
}

export function resolveProfileImageSrc(
  profileImage?: UserProfileImage | null
): string | undefined {
  if (!profileImage?.key) {
    return undefined;
  }
  const resolved = resolveMediaDisplayUrl(profileImage);
  return resolved || undefined;
}