import type { Metadata } from "next";
import { EnquiryRecordPanel } from "@/features/admin/sales/enquiries/components/enquiry-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Create Enquiry",
};

export default function SalesEnquiryNewPage() {
  return <EnquiryRecordPanel mode="create" />;
}