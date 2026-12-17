import Link from "next/link";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold text-[var(--brand-primary)]">Page not found</h1>
      <p className="text-sm text-[var(--admin-muted)]">The requested page does not exist.</p>
      <Link
        href="/"
        className="text-sm font-medium text-[var(--brand-secondary)] underline-offset-4 hover:underline"
      >
        Return home
      </Link>
    </main>
  );
}