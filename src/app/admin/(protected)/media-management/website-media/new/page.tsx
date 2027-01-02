import type { Metadata } from "next";
import { WebsiteMediaRecordPanel } from "@/features/admin/media-management/website-media/components/website-media-record-panel";

export const instant = false;

export const metadata: Metadata = {
  title: "Add Website Media",
};

export default function WebsiteMediaNewPage() {
  return <WebsiteMediaRecordPanel mode="create" />;
}