import type { Metadata } from "next";
import { UsersDirectory } from "@/features/admin/people-access/users/components/users-directory";

export const metadata: Metadata = {
  title: "User Directory",
};

export default function UsersPage() {
  return <UsersDirectory />;
}