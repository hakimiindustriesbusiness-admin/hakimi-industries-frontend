import type { Metadata } from "next";
import { LoginForm } from "@/features/admin/auth/components/login-form";

export { instant } from "@/lib/route-segment-config/admin-record-instant";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export default function AdminLoginPage() {
  return <LoginForm />;
}