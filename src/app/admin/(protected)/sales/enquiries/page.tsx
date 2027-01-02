import type { Metadata } from "next";
import { EnquiriesDirectory } from "@/features/admin/sales/enquiries/components/enquiries-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Enquiries",
};

export default function SalesEnquiriesPage() {
  return <EnquiriesDirectory />;
}