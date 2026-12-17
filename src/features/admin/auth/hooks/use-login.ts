"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authService } from "@/features/admin/auth/services/auth.service";
import type { LoginPayload } from "@/features/admin/auth/types/auth.types";
import { useAuthStore } from "@/stores/auth-store";
import { adminRoutes } from "@/config/admin-routes.config";
import { showApiErrorToast, toastSuccess } from "@/lib/feedback/toast";

const REDIRECT_DELAY_MS = 450;

export function useLogin() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);

  return useMutation({
    meta: { skipErrorToast: true },
    mutationFn: (payload: LoginPayload) => authService.login(payload),
    onSuccess: (response) => {
      const { user, requiresPasswordChange } = response.data;
      setSession(user, requiresPasswordChange);
      toastSuccess("Signed in successfully.");

      window.setTimeout(() => {
        if (requiresPasswordChange || user.isTemporaryPassword) {
          router.replace("/admin/change-password");
          return;
        }
        router.replace(adminRoutes.overview);
      }, REDIRECT_DELAY_MS);
    },
    onError: (error) => {
      showApiErrorToast(error, "Sign-in failed. Please try again.");
    },
  });
}