import type { Metadata } from "next";
import { CategoriesDirectory } from "@/features/admin/products/categories/components/categories-directory";

export const metadata: Metadata = {
  title: "Categories",
};

export default function ProductCategoriesPage() {
  return <CategoriesDirectory />;
}