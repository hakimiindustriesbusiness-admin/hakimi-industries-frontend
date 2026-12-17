import type { Metadata } from "next";
import { ChangePasswordGuard } from "@/features/admin/auth/components/change-password-guard";
import { ChangePasswordForm } from "@/features/admin/auth/components/change-password-form";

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