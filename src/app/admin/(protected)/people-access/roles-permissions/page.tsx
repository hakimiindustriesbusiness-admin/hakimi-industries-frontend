import type { Metadata } from "next";
import { RolesPermissionsPanel } from "@/features/admin/people-access/roles-permissions/components/roles-permissions-panel";

export const metadata: Metadata = {
  title: "Roles & Permissions",
};

export default function RolesPermissionsPage() {
  return <RolesPermissionsPanel />;
}