"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { authService } from "@/features/admin/auth/services/auth.service";
import { useAuthStore } from "@/stores/auth-store";

export type LogoutVariables = {
  redirectTo?: string;
};

export function useLogout() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const clearSession = useAuthStore((s) => s.clearSession);

  return useMutation<void, Error, LogoutVariables | undefined>({
    mutationFn: async () => {
      await authService.logout();
    },
    onSettled: (_data, _error, variables) => {
      clearSession();
      queryClient.clear();
      router.replace(variables?.redirectTo ?? "/admin/login");
    },
  });
}