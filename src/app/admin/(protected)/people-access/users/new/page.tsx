import type { Metadata } from "next";
import { UserRecordPanel } from "@/features/admin/people-access/users/components/user-record-panel";

export const metadata: Metadata = {
  title: "Create user",
};

export default function NewUserPage() {
  return <UserRecordPanel mode="create" />;
}