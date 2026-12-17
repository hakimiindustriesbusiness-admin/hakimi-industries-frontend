"use client";

import { useQuery } from "@tanstack/react-query";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/features/admin/auth/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";
import { ApiError } from "@/lib/api/api-error";
import { isPasswordChangeRequiredError } from "@/lib/auth/auth-helpers";

export function useAuthMeQuery(enabled = true) {
  const setSession = useAuthStore((s) => s.setSession);
  const clearSession = useAuthStore((s) => s.clearSession);
  const setHydrated = useAuthStore((s) => s.setHydrated);

  const query = useQuery({
    queryKey: ["auth", "me"],
    queryFn: async () => {
      const response = await authService.me();
      return response.data;
    },
    enabled,
    retry: false,
    meta: { skipErrorToast: true },
  });

  useEffect(() => {
    if (query.isSuccess && query.data) {
      setSession(query.data, query.data.isTemporaryPassword);
    }
    if (query.isError) {
      clearSession();
      setHydrated(true);
    }
  }, [query.isSuccess, query.isError, query.data, setSession, clearSession, setHydrated]);

  return query;
}

export function useAuthBootstrap() {
  return useAuthMeQuery(true);
}

export function useRedirectOnAuthError(error: unknown, loginPath = "/admin/login") {
  const router = useRouter();

  useEffect(() => {
    if (error instanceof ApiError && error.status === 401) {
      router.replace(loginPath);
    }
    if (isPasswordChangeRequiredError(error)) {
      router.replace("/admin/change-password");
    }
  }, [error, loginPath, router]);
}