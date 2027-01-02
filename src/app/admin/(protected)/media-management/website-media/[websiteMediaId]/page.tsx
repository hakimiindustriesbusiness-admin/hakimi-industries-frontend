import type { Metadata } from "next";
import { Suspense } from "react";
import { WebsiteMediaRecordRoute } from "@/features/admin/media-management/website-media/components/website-media-record-route";
import { Skeleton } from "@/components/ui/skeleton";

/** Client data + `useSearchParams`; opts out of instant-navigation validation for this segment. */
export const instant = false;

export const metadata: Metadata = {
  title: "Website Media",
};

export default function WebsiteMediaDetailPage() {
  return (
    <Suspense fallback={<Skeleton className="admin-record-skeleton" />}>
      <WebsiteMediaRecordRoute />
    </Suspense>
  );
}