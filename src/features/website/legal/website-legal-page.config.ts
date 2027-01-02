export const WEBSITE_LEGAL_PAGE_VARIANTS = ["privacy", "terms"] as const;

export type WebsiteLegalPageVariant = (typeof WEBSITE_LEGAL_PAGE_VARIANTS)[number];

export const WEBSITE_LEGAL_PAGE_COPY: Record<
  WebsiteLegalPageVariant,
  { pageLabel: string; emptyMessage: string }
> = {
  privacy: {
    pageLabel: "Privacy Policy",
    emptyMessage:
      "No privacy policy is published yet. Please check back soon or contact us for details.",
  },
  terms: {
    pageLabel: "Terms & Conditions",
    emptyMessage:
      "No terms and conditions are published yet. Please check back soon or contact us for details.",
  },
};