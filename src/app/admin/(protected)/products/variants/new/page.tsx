import { VariantRecordPanel } from "@/features/admin/products/variants/components/variant-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function ProductVariantNewPage() {
  return <VariantRecordPanel mode="create" />;
}