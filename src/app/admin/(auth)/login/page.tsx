import type { Metadata } from "next";
import { LoginForm } from "@/features/admin/auth/components/login-form";

export const metadata: Metadata = {
  title: "Admin Sign In",
};

export default function AdminLoginPage() {
  return <LoginForm />;
}