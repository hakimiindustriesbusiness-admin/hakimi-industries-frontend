"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { AdminFloatingMenuPortal } from "@/components/shared/admin-floating-menu-portal";
import { useAdminFloatingMenu } from "@/hooks/use-admin-floating-menu";
import { cn } from "@/lib/utils/cn";

export interface AdminModalFilterMultiOption {
  value: string;
  label: string;
}

interface AdminModalFilterMultiSelectProps {
  label: string;
  values: string[];
  options: readonly AdminModalFilterMultiOption[];
  onChange: (values: string[]) => void;
  /** Shown on the trigger when nothing is selected (default “All”). */
  emptySummary?: string;
  className?: string;
}

export function AdminModalFilterMultiSelect({
  label,
  values,
  options,
  onChange,
  emptySummary = "All",
  className,
}: AdminModalFilterMultiSelectProps) {
  const fieldId = useId();
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuPortalRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  const menuPortalStyle = useAdminFloatingMenu(open, triggerRef, options.length);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuPortalRef.current?.contains(target)) {
        return;
      }
      setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [open]);

  const summary = (() => {
    if (values.length === 0) {
      return emptySummary;
    }
    if (values.length === 1) {
      return options.find((option) => option.value === values[0])?.label ?? "1 selected";
    }
    return `${values.length} selected`;
  })();

  const toggleValue = (value: string) => {
    onChange(
      values.includes(value) ? values.filter((id) => id !== value) : [...values, value]
    );
  };

  return (
    <div ref={rootRef} className={cn("admin-modal-filter-field admin-filter-multi", className)}>
      <span id={fieldId} className="admin-modal-filter-label">
        {label}
      </span>
      <div className="admin-filter-multi-control">
        <button
          ref={triggerRef}
          type="button"
          className={cn(
            "admin-filter-multi-trigger",
            values.length === 0 && "admin-filter-multi-trigger--placeholder",
            open && "admin-filter-multi-trigger--open"
          )}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-labelledby={fieldId}
          onClick={() => setOpen((current) => !current)}
        >
          <span className="admin-filter-multi-trigger-text">{summary}</span>
          <HiChevronDown className="admin-filter-multi-chevron" aria-hidden />
        </button>
        <AdminFloatingMenuPortal open={open} style={menuPortalStyle} menuRef={menuPortalRef}>
          <ul
            className="admin-filter-multi-menu admin-dropdown-menu--floating"
            role="listbox"
            aria-multiselectable
          >
            {options.map((option) => {
              const checked = values.includes(option.value);
              return (
                <li key={option.value} role="option" aria-selected={checked}>
                  <label className="admin-filter-multi-option">
                    <input
                      type="checkbox"
                      className="admin-filter-multi-checkbox"
                      checked={checked}
                      onChange={() => toggleValue(option.value)}
                    />
                    <span className="admin-filter-multi-option-label">{option.label}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </AdminFloatingMenuPortal>
      </div>
    </div>
  );
}