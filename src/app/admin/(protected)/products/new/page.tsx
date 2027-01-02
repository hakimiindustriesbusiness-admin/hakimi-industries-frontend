import { ProductRecordPanel } from "@/features/admin/products/catalog/components/product-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function NewProductPage() {
  return <ProductRecordPanel key="product-create" mode="create" />;
}