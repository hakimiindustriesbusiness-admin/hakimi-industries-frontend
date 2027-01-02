import type { Metadata } from "next";
import { UsersDirectory } from "@/features/admin/people-access/users/components/users-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersPage() {
  return <UsersDirectory />;
}