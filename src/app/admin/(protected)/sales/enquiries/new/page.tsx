import type { Metadata } from "next";
import { EnquiryRecordPanel } from "@/features/admin/sales/enquiries/components/enquiry-record-panel";

export const metadata: Metadata = {
  title: "Create Enquiry",
};

export default function SalesEnquiryNewPage() {
  return <EnquiryRecordPanel mode="create" />;
}