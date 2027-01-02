import type { Metadata } from "next";
import { SubcategoriesDirectory } from "@/features/admin/products/categories/components/subcategories-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Sub categories",
};

export default function ProductSubCategoriesPage() {
  return <SubcategoriesDirectory />;
}