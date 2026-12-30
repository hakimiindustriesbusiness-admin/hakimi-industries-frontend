import { redirect } from "next/navigation";
import { adminRoutes } from "@/config/admin-routes.config";

export default function LegacyBusinessContactsRedirect() {
  redirect(adminRoutes.businessContacts);
}