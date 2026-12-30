"use client";

import { Switch } from "@/components/ui/switch";
import { PACKAGING_UI } from "@/lib/constants/product-packaging.constants";
import { cn } from "@/lib/utils/cn";

interface PackagingIsStandardSwitchProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  disabled?: boolean;
  id?: string;
}

export function PackagingIsStandardSwitch({
  checked,
  onCheckedChange,
  disabled,
  id,
}: PackagingIsStandardSwitchProps) {
  return (
    <div className="admin-active-status-switch">
      <Switch
        id={id}
        checked={checked}
        onCheckedChange={onCheckedChange}
        disabled={disabled}
        label={PACKAGING_UI.isStandardFieldLabel}
      />
      <span
        className={cn(
          "admin-active-status-switch-label",
          checked ? "admin-active-status-switch-label--on" : "admin-active-status-switch-label--off"
        )}
      >
        {checked ? PACKAGING_UI.isStandardOn : PACKAGING_UI.isStandardOff}
      </span>
    </div>
  );
}