import type { Metadata } from "next";
import { CompanyContentRecordPanel } from "@/features/admin/company-content/components/company-content-record-panel";

export const metadata: Metadata = {
  title: "Add terms",
};

export default function TermsTemplateNewPage() {
  return <CompanyContentRecordPanel mode="create" variant="terms" />;
}
