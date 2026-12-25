import { Suspense } from "react";
import { SpecificationRecordPanel } from "@/features/admin/products/specifications/components/specification-record-panel";

export default function NewProductSpecificationPage() {
  return (
    <Suspense fallback={null}>
      <SpecificationRecordPanel key="spec-create" mode="create" />
    </Suspense>
  );
}