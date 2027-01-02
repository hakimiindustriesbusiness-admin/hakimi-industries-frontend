import type { ReactNode } from "react";

/** Admin routes rely on auth and client data; opt out of instant-navigation validation. */
export const instant = false;

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return children;
}