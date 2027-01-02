import type { Metadata } from "next";
import { Suspense } from "react";
import { UserRecordRoute } from "@/features/admin/people-access/users/components/user-record-route";
import { Skeleton } from "@/components/ui/skeleton";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "User",
};

export default function UserRecordPage() {
  return (
    <Suspense fallback={<Skeleton className="admin-record-skeleton" />}>
      <UserRecordRoute />
    </Suspense>
  );
}