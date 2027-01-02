import type { Metadata } from "next";
import { UserRecordPanel } from "@/features/admin/people-access/users/components/user-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Create user",
};

export default function NewUserPage() {
  return <UserRecordPanel mode="create" />;
}