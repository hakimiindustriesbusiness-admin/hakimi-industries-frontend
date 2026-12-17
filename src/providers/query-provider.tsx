"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
  type Query,
} from "@tanstack/react-query";
import { useState, type ReactNode } from "react";
import { ApiError } from "@/lib/api/api-error";
import { showApiErrorToast } from "@/lib/feedback/toast";

interface QueryProviderProps {
  children: ReactNode;
}

type SkipToastMeta = { skipErrorToast?: boolean };

function shouldSkipQueryErrorToast(error: unknown, query: Query<unknown, unknown, unknown>): boolean {
  const meta = query.meta as SkipToastMeta | undefined;
  if (meta?.skipErrorToast) {
    return true;
  }
  if (query.queryKey[0] === "auth" && query.queryKey[1] === "me") {
    return true;
  }
  return error instanceof ApiError && error.status === 401;
}

function createQueryClient() {
  return new QueryClient({
    queryCache: new QueryCache({
      onError: (error, query) => {
        if (shouldSkipQueryErrorToast(error, query)) {
          return;
        }
        showApiErrorToast(error);
      },
    }),
    mutationCache: new MutationCache({
      onError: (error, _variables, _context, mutation) => {
        if ((mutation.meta as SkipToastMeta | undefined)?.skipErrorToast) {
          return;
        }
        showApiErrorToast(error);
      },
    }),
    defaultOptions: {
      queries: {
        staleTime: 60_000,
        retry: (count, error) => {
          const status = (error as { status?: number }).status;
          if (status === 401 || status === 403) return false;
          return count < 1;
        },
      },
      mutations: {
        throwOnError: false,
      },
    },
  });
}

export function QueryProvider({ children }: QueryProviderProps) {
  const [client] = useState(() => createQueryClient());

  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}