import type { Metadata } from "next";
import { BusinessContactsDirectory } from "@/features/admin/contact-management/business-contacts/components/business-contacts-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "All Business Contacts",
};

export default function BusinessContactsPage() {
  return <BusinessContactsDirectory />;
}