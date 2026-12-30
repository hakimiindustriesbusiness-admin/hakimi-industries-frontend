import type { Metadata } from "next";
import { EnquiriesDirectory } from "@/features/admin/sales/enquiries/components/enquiries-directory";

export const metadata: Metadata = {
  title: "Enquiries",
};

export default function SalesEnquiriesPage() {
  return <EnquiriesDirectory />;
}