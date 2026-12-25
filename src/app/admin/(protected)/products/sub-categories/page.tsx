import type { Metadata } from "next";
import { SubcategoriesDirectory } from "@/features/admin/products/categories/components/subcategories-directory";

export const metadata: Metadata = {
  title: "Sub categories",
};

export default function ProductSubCategoriesPage() {
  return <SubcategoriesDirectory />;
}