"use client";

import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils/cn";

interface AdminActiveStatusSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export function AdminActiveStatusSwitch({
  checked,
  onCheckedChange,
  disabled,
  id,
}: AdminActiveStatusSwitchProps) {
  return (
    <div className="admin-active-status-switch">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        label="Active status"
      />
      <span
        className={cn(
          "admin-active-status-switch-label",
          checked ? "admin-active-status-switch-label--on" : "admin-active-status-switch-label--off"
        )}
      >
        {checked ? "Active" : "Inactive"}
      </span>
    </div>
  );
}