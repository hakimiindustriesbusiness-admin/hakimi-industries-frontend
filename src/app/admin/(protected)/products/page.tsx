import { ProductsDirectory } from "@/features/admin/products/catalog/components/products-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function ProductsPage() {
  return <ProductsDirectory />;
}