"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthBootstrap } from "@/features/admin/auth/hooks/use-auth";
import { useAuthStore } from "@/stores/auth-store";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api/api-error";
import { adminRoutes } from "@/config/admin-routes.config";

export function ChangePasswordGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const query = useAuthBootstrap();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (!query.isFetched) return;
    if (query.isError) {
      const err = query.error;
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/admin/login");
      }
      return;
    }
    if (user && !user.isTemporaryPassword) {
      router.replace(adminRoutes.overview);
    }
  }, [query.isFetched, query.isError, query.error, user, router]);

  if (query.isLoading) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <Spinner className="h-8 w-8 text-[var(--brand-primary)]" />
      </div>
    );
  }

  if (!user) return null;

  return <>{children}</>;
}