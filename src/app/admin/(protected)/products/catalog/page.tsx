import { redirect } from "next/navigation";
import { adminRoutes } from "@/config/admin-routes.config";

export default function LegacyProductsCatalogPage() {
  redirect(adminRoutes.products);
}