import { CompanyContentRecordRoute } from "@/features/admin/company-content/components/company-content-record-route";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function PrivacyPolicyRecordPage() {
  return <CompanyContentRecordRoute variant="privacy" />;
}
