import { QuotationRecordRoute } from "@/features/admin/sales/quotations/components/quotation-record-route";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export default function SalesQuotationCreatePage() {
  return <QuotationRecordRoute mode="create" />;
}