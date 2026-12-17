import type { Metadata } from "next";
import { Suspense } from "react";
import { UserRecordRoute } from "@/features/admin/people-access/users/components/user-record-route";

export const metadata: Metadata = {
  title: "User",
};

interface UserRecordPageProps {
  params: Promise<{ userId: string }>;
}

export default async function UserRecordPage({ params }: UserRecordPageProps) {
  const { userId } = await params;

  return (
    <Suspense fallback={null}>
      <UserRecordRoute userId={userId} />
    </Suspense>
  );
}