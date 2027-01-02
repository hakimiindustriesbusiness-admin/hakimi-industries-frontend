/**
 * Re-export on admin record `page.tsx` files that use client data / `useSearchParams`
 * when you want to opt that segment out of instant-navigation validation explicitly.
 * Project default is `manual-warning` in next.config (see instantInsights).
 */
export const instant = false;