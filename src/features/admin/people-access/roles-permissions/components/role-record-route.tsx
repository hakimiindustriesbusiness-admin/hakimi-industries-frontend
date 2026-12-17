"use client";

import { useSearchParams } from "next/navigation";
import { RoleRecordPanel } from "@/features/admin/people-access/roles-permissions/components/role-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

interface RoleRecordRouteProps {
  roleId: string;
}

export function RoleRecordRoute({ roleId }: RoleRecordRouteProps) {
  const searchParams = useSearchParams();
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return <RoleRecordPanel mode={mode} roleId={roleId} />;
}