"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";

interface CompanyContentPublishedSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  /** Tighter layout for table rows. */
  compact?: boolean;
}

export function CompanyContentPublishedSwitch({
  checked,
  onCheckedChange,
  disabled,
  compact = false,
}: CompanyContentPublishedSwitchProps) {
  return (
    <div
      className={cn(
        "admin-active-status-switch admin-company-content-published-switch",
        compact && "admin-company-content-published-switch--compact"
      )}
    >
      <Switch
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        label="Published on content"
      />
      <span
        className={cn(
          "admin-active-status-switch-label",
          checked ? "admin-active-status-switch-label--on" : "admin-active-status-switch-label--off"
        )}
      >
        {checked ? "Published" : "Hidden"}
      </span>
    </div>
  );
}