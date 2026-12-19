import type { Metadata } from "next";
import { UsersDirectory } from "@/features/admin/people-access/users/components/users-directory";

export const metadata: Metadata = {
  title: "Users",
};

export default function UsersPage() {
  return <UsersDirectory />;
}