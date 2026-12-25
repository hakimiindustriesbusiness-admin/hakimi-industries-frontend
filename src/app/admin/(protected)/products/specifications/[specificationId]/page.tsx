import { Suspense } from "react";
import { SpecificationRecordRoute } from "@/features/admin/products/specifications/components/specification-record-route";

export default function ProductSpecificationDetailPage() {
  return (
    <Suspense fallback={null}>
      <SpecificationRecordRoute />
    </Suspense>
  );
}