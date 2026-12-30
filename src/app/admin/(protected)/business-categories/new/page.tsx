import type { Metadata } from "next";
import { BusinessCategoryRecordPanel } from "@/features/admin/contact-management/business-categories/components/business-category-record-panel";

export const metadata: Metadata = {
  title: "Add Business Category",
};

export default function BusinessCategoryNewPage() {
  return <BusinessCategoryRecordPanel mode="create" />;
}