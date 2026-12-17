import Image from "next/image";
import { cn } from "@/lib/utils/cn";

interface AvatarProps {
  src?: string | null;
  alt: string;
  initials?: string;
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "h-8 w-8 text-xs",
  md: "h-10 w-10 text-sm",
  lg: "h-12 w-12 text-base",
};

export function Avatar({ src, alt, initials, className, size = "md" }: AvatarProps) {
  if (src) {
    return (
      <Image
        src={src}
        alt={alt}
        width={48}
        height={48}
        className={cn("rounded-full object-cover", sizes[size], className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-flex items-center justify-center rounded-full bg-[var(--brand-primary)] font-semibold text-white",
        sizes[size],
        className
      )}
      aria-hidden={!!initials}
    >
      {initials ?? "?"}
    </span>
  );
}