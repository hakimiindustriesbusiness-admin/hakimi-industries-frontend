import type { Metadata } from "next";
import { BusinessContactRecordPanel } from "@/features/admin/contact-management/business-contacts/components/business-contact-record-panel";

export const metadata: Metadata = {
  title: "Add Contact",
};

export default function BusinessContactNewPage() {
  return <BusinessContactRecordPanel mode="create" />;
}