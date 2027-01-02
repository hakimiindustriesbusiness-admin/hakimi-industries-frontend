import type { Metadata } from "next";
import { BusinessCategoriesDirectory } from "@/features/admin/contact-management/business-categories/components/business-categories-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Business Categories",
};

export default function BusinessCategoriesPage() {
  return <BusinessCategoriesDirectory />;
}