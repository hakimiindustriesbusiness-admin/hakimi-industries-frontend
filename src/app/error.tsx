"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold">Unexpected error</h1>
      <p className="max-w-md text-sm text-[var(--admin-muted)]">
        An unexpected problem occurred. You can try again or contact support if it continues.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}