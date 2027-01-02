import type { Metadata } from "next";
import { MyProfilePanel } from "@/features/admin/people-access/my-profile/components/my-profile-panel";

/** Client auth and profile data; opts out of instant-navigation validation for this segment. */
export const instant = false;

export const metadata: Metadata = {
  title: "My Profile",
};

export default function MyProfilePage() {
  return <MyProfilePanel />;
}