import { HiOutlineShieldCheck } from "react-icons/hi2";

interface AuthFormHeaderProps {
  badge?: string;
  title: string;
  description: string;
  align?: "center" | "left";
}

export function AuthFormHeader({
  badge = "Secure access",
  title,
  description,
  align = "left",
}: AuthFormHeaderProps) {
  const isCenter = align === "center";

  return (
    <header className={isCenter ? "text-center" : "text-center lg:text-left"}>
      <div className={isCenter ? "flex justify-center" : "flex justify-center lg:justify-start"}>
        <span className="admin-auth-secure-badge">
          <HiOutlineShieldCheck className="h-3.5 w-3.5 text-[var(--brand-secondary)]" aria-hidden />
          {badge}
        </span>
      </div>
      <h2 className="admin-auth-title mt-4">{title}</h2>
      <p className="admin-auth-lead mt-2">{description}</p>
    </header>
  );
}