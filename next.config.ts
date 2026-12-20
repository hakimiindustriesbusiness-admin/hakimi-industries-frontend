import type { NextConfig } from "next";
import { buildRemoteImagePatterns } from "./src/config/remote-image-patterns";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: buildRemoteImagePatterns(),
  },
  cacheComponents: true,
  partialPrefetching: true,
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
