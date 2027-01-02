import type { Metadata } from "next";
import { PackagingRecordPanel } from "@/features/admin/sales/product-packaging/components/packaging-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Add Product Packaging",
};

export default function ProductPackagingNewPage() {
  return <PackagingRecordPanel mode="create" />;
}