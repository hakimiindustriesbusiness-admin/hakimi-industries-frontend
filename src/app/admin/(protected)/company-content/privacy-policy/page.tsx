import type { Metadata } from "next";
import { PrivacyPolicyDirectory } from "@/features/admin/company-content/components/privacy-policy-directory";

export const metadata: Metadata = {
  title: "Privacy Policy",
};

export default function PrivacyPolicyPage() {
  return <PrivacyPolicyDirectory />;
}
