"use client";

import { useEffect, useId, useRef, useState } from "react";
import { HiChevronDown } from "react-icons/hi2";
import { AdminFloatingMenuPortal } from "@/components/shared/admin-floating-menu-portal";
import { useAdminFloatingMenu } from "@/hooks/use-admin-floating-menu";
import { cn } from "@/lib/utils/cn";

export interface AdminMultiSelectOption {
  value: string;
  label: string;
}

export interface AdminMultiSelectProps {
  options: readonly AdminMultiSelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  className?: string;
  id?: string;
}

export function AdminMultiSelect({
  options,
  values,
  onChange,
  placeholder = "Select options",
  disabled = false,
  hasError,
  className,
  id: idProp,
}: AdminMultiSelectProps) {
  const generatedId = useId();
  const id = idProp ?? generatedId;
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
    if (values.length === 0) return placeholder;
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
    <div
      ref={rootRef}
      className={cn(
        "admin-filter-multi-control admin-multi-select",
        hasError && "admin-dropdown--error",
        disabled && "admin-dropdown--disabled",
        className
      )}
    >
      <button
        ref={triggerRef}
        type="button"
        id={id}
        className={cn(
          "admin-filter-multi-trigger admin-multi-select__trigger",
          values.length === 0 && "admin-filter-multi-trigger--placeholder",
          open && "admin-filter-multi-trigger--open"
        )}
        aria-haspopup="listbox"
        aria-expanded={open}
        disabled={disabled}
        onClick={() => !disabled && setOpen((current) => !current)}
      >
        <span className="admin-filter-multi-trigger-text">{summary}</span>
        <HiChevronDown className="admin-filter-multi-chevron" aria-hidden />
      </button>
      <AdminFloatingMenuPortal open={open} style={menuPortalStyle} menuRef={menuPortalRef}>
        <ul
          className="admin-filter-multi-menu admin-dropdown-menu--floating"
          role="listbox"
          aria-multiselectable
          aria-labelledby={id}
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
                    disabled={disabled}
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
  );
}