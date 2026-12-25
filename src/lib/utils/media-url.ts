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

function isRemoteObjectStorageUrl(url: string): boolean {
  return (
    /\.amazonaws\.com(\/|$)/i.test(url) ||
    /\.cloudfront\.net(\/|$)/i.test(url)
  );
}

export function resolveMediaDisplayUrl(media: { key: string; url?: string | null }): string {
  const rawUrl = media.url?.trim();
  const key = media.key?.trim();
  const publicBase = mediaPublicBaseUrl();

  if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
    if (isRemoteObjectStorageUrl(rawUrl)) {
      return rawUrl;
    }
    if (publicBase && rawUrl.startsWith(publicBase)) {
      return rawUrl;
    }
    if (!publicBase) {
      return rawUrl;
    }
  }

  if (key && publicBase) {
    return buildMediaPublicUrl(key);
  }

  if (rawUrl && /^https?:\/\//i.test(rawUrl)) {
    return rawUrl;
  }
  if (rawUrl?.startsWith("/")) {
    return rawUrl;
  }
  if (key) {
    return buildMediaPublicUrl(key);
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