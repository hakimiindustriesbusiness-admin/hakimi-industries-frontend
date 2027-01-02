import type { Metadata } from "next";
import { RolesPermissionsPanel } from "@/features/admin/people-access/roles-permissions/components/roles-permissions-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Roles & Permissions",
};

export default function RolesPermissionsPage() {
  return <RolesPermissionsPanel />;
}