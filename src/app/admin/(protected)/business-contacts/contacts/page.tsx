import { redirect } from "next/navigation";
import { adminRoutes } from "@/config/admin-routes.config";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function LegacyBusinessContactsRedirect() {
  redirect(adminRoutes.businessContacts);
}