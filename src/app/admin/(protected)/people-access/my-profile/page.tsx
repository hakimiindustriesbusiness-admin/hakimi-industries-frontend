import type { Metadata } from "next";
import { MyProfilePanel } from "@/features/admin/people-access/my-profile/components/my-profile-panel";

export const metadata: Metadata = {
  title: "My Profile",
};

export default function MyProfilePage() {
  return <MyProfilePanel />;
}