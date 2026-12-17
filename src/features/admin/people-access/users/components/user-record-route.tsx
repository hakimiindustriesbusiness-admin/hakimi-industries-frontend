"use client";

import { useSearchParams } from "next/navigation";
import { UserRecordPanel } from "@/features/admin/people-access/users/components/user-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

interface UserRecordRouteProps {
  userId: string;
}

export function UserRecordRoute({ userId }: UserRecordRouteProps) {
  const searchParams = useSearchParams();
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  return <UserRecordPanel mode={mode} userId={userId} />;
}