import type { Metadata } from "next";
import { CompanyContentRecordPanel } from "@/features/admin/company-content/components/company-content-record-panel";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Add privacy policy",
};

export default function PrivacyPolicyNewPage() {
  return <CompanyContentRecordPanel mode="create" variant="privacy" />;
}
