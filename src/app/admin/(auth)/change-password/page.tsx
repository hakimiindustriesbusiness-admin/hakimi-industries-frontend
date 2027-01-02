import type { Metadata } from "next";
import { ChangePasswordGuard } from "@/features/admin/auth/components/change-password-guard";
import { ChangePasswordForm } from "@/features/admin/auth/components/change-password-form";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Change Password",
};

export default function AdminChangePasswordPage() {
  return (
    <ChangePasswordGuard>
      <ChangePasswordForm />
    </ChangePasswordGuard>
  );
}