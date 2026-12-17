import type { Metadata } from "next";
import { RoleRecordPanel } from "@/features/admin/people-access/roles-permissions/components/role-record-panel";

export const metadata: Metadata = {
  title: "Create role",
};

export default function NewRolePage() {
  return <RoleRecordPanel mode="create" />;
}