import type { Metadata } from "next";
import { ProductPackagingDirectory } from "@/features/admin/sales/product-packaging/components/product-packaging-directory";

export const metadata: Metadata = {
  title: "Product Packaging",
};

export default function ProductPackagingPage() {
  return <ProductPackagingDirectory />;
}