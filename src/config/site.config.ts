import { brandConfig } from "./appearance/brand.config";

export const siteConfig = {
  name: brandConfig.companyName,
  description:
    "Hakimi Industries — enterprise operations and administration platform.",
  publicUrl: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3001",
  apiBaseUrl: process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:5173",
} as const;