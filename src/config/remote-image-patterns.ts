import type { RemotePattern } from "next/dist/shared/lib/image-config";

function patternForOrigin(origin: string): RemotePattern | null {
  try {
    const url = new URL(origin);
    return {
      protocol: url.protocol.replace(":", "") as "http" | "https",
      hostname: url.hostname,
      port: url.port,
      pathname: "/**",
    };
  } catch {
    return null;
  }
}

/** Hostnames allowed for `next/image` (profile photos, CDN, S3). */
export function buildRemoteImagePatterns(): RemotePattern[] {
  const patterns: RemotePattern[] = [];
  const seen = new Set<string>();

  const add = (pattern: RemotePattern | null) => {
    if (!pattern?.hostname || seen.has(pattern.hostname)) {
      return;
    }
    seen.add(pattern.hostname);
    patterns.push(pattern);
  };

  const publicBase = process.env.NEXT_PUBLIC_S3_PUBLIC_BASE_URL?.trim();
  if (publicBase) {
    add(patternForOrigin(publicBase));
  }

  // Virtual-hosted S3 URLs: `<bucket>.s3.<region>.amazonaws.com`
  add({
    protocol: "https",
    hostname: "*.s3.*.amazonaws.com",
    pathname: "/**",
  });

  return patterns;
}