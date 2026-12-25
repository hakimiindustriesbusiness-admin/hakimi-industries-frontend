import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryRecordRoute } from "@/features/admin/products/categories/components/category-record-route";

export const metadata: Metadata = {
  title: "Category",
};

export default function CategoryRecordPage() {
  return (
    <Suspense fallback={null}>
      <CategoryRecordRoute catalog="main" />
    </Suspense>
  );
}