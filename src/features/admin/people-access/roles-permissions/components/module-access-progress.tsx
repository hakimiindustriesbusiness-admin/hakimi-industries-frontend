import { cn } from "@/lib/utils/cn";

interface ModuleAccessProgressProps {
  percent: number;
  fullAccess?: boolean;
  variant?: "default" | "compact";
  className?: string;
}

export function ModuleAccessProgress({
  percent,
  fullAccess = false,
  variant = "default",
  className,
}: ModuleAccessProgressProps) {
  const displayPercent = fullAccess ? 100 : Math.min(100, Math.max(0, percent));
  const label = fullAccess ? "Full access" : "Partial access";

  return (
    <div
      className={cn(
        "admin-module-access-progress",
        variant === "compact" && "admin-module-access-progress--compact",
        fullAccess && "admin-module-access-progress--full",
        !fullAccess && displayPercent > 0 && "admin-module-access-progress--partial",
        className
      )}
    >
      <div className="admin-module-access-progress-labels">
        <span className="admin-module-access-progress-text">{label}</span>
        <span className="admin-module-access-progress-percent">{displayPercent}%</span>
      </div>
      <div
        className="admin-module-access-progress-track"
        role="progressbar"
        aria-valuenow={displayPercent}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${label}, ${displayPercent}%`}
      >
        <div
          className="admin-module-access-progress-fill"
          style={{ width: `${displayPercent}%` }}
        />
      </div>
    </div>
  );
}