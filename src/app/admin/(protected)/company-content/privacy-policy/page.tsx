import type { Metadata } from "next";
import { PrivacyPolicyDirectory } from "@/features/admin/company-content/components/privacy-policy-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyDirectory />;
}
