import type { Metadata } from "next";
import { OverviewDashboard } from "@/features/admin/overview/components/overview-dashboard";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Overview",
};

export default function OverviewPage() {
  return <OverviewDashboard />;
}