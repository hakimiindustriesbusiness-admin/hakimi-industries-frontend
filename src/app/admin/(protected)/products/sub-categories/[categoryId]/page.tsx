import { Suspense } from "react";
import type { Metadata } from "next";
import { CategoryRecordRoute } from "@/features/admin/products/categories/components/category-record-route";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Subcategory",
};

export default function SubCategoryRecordPage() {
  return (
    <Suspense fallback={null}>
      <CategoryRecordRoute catalog="sub" />
    </Suspense>
  );
}