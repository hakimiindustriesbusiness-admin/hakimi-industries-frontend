import { Suspense } from "react";
import { SpecificationRecordRoute } from "@/features/admin/products/specifications/components/specification-record-route";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function ProductSpecificationDetailPage() {
  return (
    <Suspense fallback={null}>
      <SpecificationRecordRoute />
    </Suspense>
  );
}