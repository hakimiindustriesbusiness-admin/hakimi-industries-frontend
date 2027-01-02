import type { Metadata } from "next";
import { Suspense } from "react";
import { RoleRecordRoute } from "@/features/admin/people-access/roles-permissions/components/role-record-route";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Role",
};

interface RoleRecordPageProps {
  params: Promise<{ roleId: string }>;
}

export default async function RoleRecordPage({ params }: RoleRecordPageProps) {
  const { roleId } = await params;

  return (
    <Suspense fallback={null}>
      <RoleRecordRoute roleId={roleId} />
    </Suspense>
  );
}