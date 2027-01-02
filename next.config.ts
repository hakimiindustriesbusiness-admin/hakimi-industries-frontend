import type { NextConfig } from "next";
import { buildRemoteImagePatterns } from "./src/config/remote-image-patterns";

const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5173").replace(
  /\/$/,
  ""
);

const nextConfig: NextConfig = {
  async rewrites() {
    return [
      {
        source: "/api/v1/:path*",
        destination: `${apiBase}/api/v1/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: buildRemoteImagePatterns(),
  },
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    /** Admin record screens load client data; validate instant UI only when a route sets `instant` explicitly. */
    instantInsights: {
      validationLevel: "manual-warning",
    },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
