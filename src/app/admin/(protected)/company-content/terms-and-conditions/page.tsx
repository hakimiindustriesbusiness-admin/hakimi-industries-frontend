import type { Metadata } from "next";
import { TermsAndConditionsDirectory } from "@/features/admin/company-content/components/terms-and-conditions-directory";

export const metadata: Metadata = {
  title: "Terms & Conditions",
};

export default function TermsAndConditionsPage() {
  return <TermsAndConditionsDirectory />;
}
