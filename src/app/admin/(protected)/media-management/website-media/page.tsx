import type { Metadata } from "next";
import { WebsiteMediaDirectory } from "@/features/admin/media-management/website-media/components/website-media-directory";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Website Media",
};

export default function WebsiteMediaPage() {
  return <WebsiteMediaDirectory />;
}