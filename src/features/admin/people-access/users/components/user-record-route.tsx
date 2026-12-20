"use client";

import { useParams, useSearchParams } from "next/navigation";
import { UserRecordPanel } from "@/features/admin/people-access/users/components/user-record-panel";
import { adminRecordModeFromSearchParam } from "@/types/admin-record.types";

export function UserRecordRoute() {
  const params = useParams();
  const searchParams = useSearchParams();
  const userId = typeof params.userId === "string" ? params.userId : undefined;
  const mode = adminRecordModeFromSearchParam(searchParams.get("mode"));

  if (!userId) {
    return null;
  }

  return <UserRecordPanel mode={mode} userId={userId} />;
}