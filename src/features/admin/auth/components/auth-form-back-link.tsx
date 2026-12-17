import Link from "next/link";
import { HiOutlineHome } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

interface AuthFormBackLinkProps {
  className?: string;
}

export function AuthFormBackLink({ className }: AuthFormBackLinkProps) {
  return (
    <Link href="/" className={cn("admin-auth-back-ghost", className)}>
      <HiOutlineHome className="h-4 w-4 shrink-0 text-[var(--brand-secondary)]" aria-hidden />
      <span>Back to website</span>
    </Link>
  );
}