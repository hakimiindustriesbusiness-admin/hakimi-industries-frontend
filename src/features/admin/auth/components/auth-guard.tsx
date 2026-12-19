"use client";

import { useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useAuthBootstrap } from "@/features/admin/auth/hooks/use-auth";
import { useAuthStore } from "@/stores/auth-store";
import { Spinner } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api/api-error";

interface AuthGuardProps {
  children: ReactNode;
  requireFullSession?: boolean;
}

export function AuthGuard({ children, requireFullSession = true }: AuthGuardProps) {
  const router = useRouter();
  const query = useAuthBootstrap();
  const user = useAuthStore((s) => s.user);
  const isHydrated = useAuthStore((s) => s.isHydrated);
  const requiresPasswordChange = useAuthStore((s) => s.requiresPasswordChange);

  useEffect(() => {
    if (!query.isFetched) return;

    if (query.isError) {
      const err = query.error;
      if (err instanceof ApiError && err.status === 401) {
        router.replace("/admin/login");
      }
      return;
    }

    if (user && requireFullSession && (requiresPasswordChange || user.isTemporaryPassword)) {
      router.replace("/admin/change-password");
    }
  }, [query.isFetched, query.isError, query.error, user, requireFullSession, requiresPasswordChange, router]);

  const isBootstrapping = query.isLoading || !isHydrated;

  if (isBootstrapping) {
    return (
      <>
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--admin-background)]">
          <Spinner className="h-8 w-8 text-[var(--brand-primary)]" />
        </div>
        {/* Keep route segments mounted while session resolves (Next.js instant-nav validation). */}
        <div className="invisible h-0 overflow-hidden" aria-hidden>
          {children}
        </div>
      </>
    );
  }

  if (!user) {
    return null;
  }

  if (requireFullSession && (requiresPasswordChange || user.isTemporaryPassword)) {
    return null;
  }

  return <>{children}</>;
}