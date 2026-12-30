"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  type FocusEventHandler,
  type KeyboardEvent,
} from "react";
import { HiCheck, HiChevronDown } from "react-icons/hi2";
import { AdminFloatingMenuPortal } from "@/components/shared/admin-floating-menu-portal";
import { useAdminFloatingMenu } from "@/hooks/use-admin-floating-menu";
import { cn } from "@/lib/utils/cn";

export interface AdminDropdownOption {
  value: string;
  label: string;
}

export interface AdminDropdownSelectProps
  extends Omit<
    React.SelectHTMLAttributes<HTMLSelectElement>,
    "children" | "size"
  > {
  options: readonly AdminDropdownOption[];
  placeholder?: string;
  isLoading?: boolean;
  loadingLabel?: string;
  hasError?: boolean;
  /** Search field inside the dropdown menu (filters via parent-refetched `options`). */
  enableSearch?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  /** Shown in the menu when search is enabled and there are no options. */
  menuEmptyMessage?: string;
}

function assignRef<T>(ref: React.ForwardedRef<T>, value: T | null) {
  if (typeof ref === "function") {
    ref(value);
  } else if (ref) {
    ref.current = value;
  }
}

export const AdminDropdownSelect = forwardRef<HTMLSelectElement, AdminDropdownSelectProps>(
  function AdminDropdownSelect(
    {
      options,
      placeholder,
      isLoading = false,
      loadingLabel = "Loading…",
      hasError,
      className,
      disabled,
      id: idProp,
      name,
      value,
      defaultValue,
      onChange,
      onBlur,
      enableSearch = false,
      searchValue = "",
      onSearchChange,
      searchPlaceholder = "Search…",
      menuEmptyMessage = "No results found",
      ...rest
    },
    ref
  ) {
    const generatedId = useId();
    const id = idProp ?? generatedId;
    const listboxId = `${id}-listbox`;
    const rootRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const menuPortalRef = useRef<HTMLDivElement>(null);
    const selectRef = useRef<HTMLSelectElement>(null);
    const [open, setOpen] = useState(false);
    const [highlightIndex, setHighlightIndex] = useState(-1);
    const isControlled = value !== undefined && value !== null;
    const [uncontrolledValue, setUncontrolledValue] = useState(() =>
      defaultValue !== undefined && defaultValue !== null ? String(defaultValue) : ""
    );

    useImperativeHandle(ref, () => selectRef.current as HTMLSelectElement);

    const emptyLabel = isLoading ? loadingLabel : placeholder;
    const hasEmptyOption = emptyLabel != null && emptyLabel.length > 0;

    const selectedValue = isControlled ? String(value) : uncontrolledValue;

    const placeholderActive = hasEmptyOption && selectedValue === "";

    useEffect(() => {
      if (isControlled) return;
      const select = selectRef.current;
      if (!select) return;
      const syncFromSelect = () => setUncontrolledValue(select.value);
      syncFromSelect();
      select.addEventListener("change", syncFromSelect);
      return () => select.removeEventListener("change", syncFromSelect);
    }, [isControlled, options]);

    useEffect(() => {
      if (isControlled || defaultValue === undefined || defaultValue === null) return;
      setUncontrolledValue(String(defaultValue));
    }, [defaultValue, isControlled]);

    const selectedLabel =
      options.find((option) => option.value === selectedValue)?.label ??
      (placeholderActive ? emptyLabel : selectedValue);

    const isDisabled = Boolean(disabled || isLoading);

    const commitValue = useCallback(
      (nextValue: string) => {
        const select = selectRef.current;
        if (!select) {
          setOpen(false);
          return;
        }
        if (select.value !== nextValue) {
          select.value = nextValue;
          select.dispatchEvent(new Event("change", { bubbles: true }));
          if (!isControlled) {
            setUncontrolledValue(nextValue);
          }
        }
        setOpen(false);
      },
      [isControlled]
    );

    const handleBlur: FocusEventHandler<HTMLButtonElement> = (event) => {
      const related = event.relatedTarget as Node | null;
      if (related && (rootRef.current?.contains(related) || menuPortalRef.current?.contains(related))) {
        return;
      }
      if (open) {
        setOpen(false);
      }
      const select = selectRef.current;
      if (select) {
        onBlur?.({
          target: select,
          currentTarget: select,
        } as React.FocusEvent<HTMLSelectElement>);
      }
    };

    const selectableOptions = hasEmptyOption
      ? [{ value: "", label: emptyLabel! }, ...options]
      : [...options];

    const menuOptions = useMemo(() => {
      if (enableSearch && hasEmptyOption) {
        return [...options];
      }
      if (hasEmptyOption) {
        return [{ value: "", label: emptyLabel! }, ...options];
      }
      return [...options];
    }, [enableSearch, hasEmptyOption, emptyLabel, options]);

    const menuOptionCount = Math.max(menuOptions.length, enableSearch ? 1 : 0);

    const menuPortalStyle = useAdminFloatingMenu(open, triggerRef, menuOptionCount, enableSearch);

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

    useEffect(() => {
      if (!open) {
        setHighlightIndex(-1);
      }
    }, [open]);

    useEffect(() => {
      if (!open || !enableSearch) return;
      const input = menuPortalRef.current?.querySelector<HTMLInputElement>(
        ".admin-dropdown-menu-search-input"
      );
      input?.focus();
    }, [open, enableSearch]);

    const onTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
      if (isDisabled) return;
      if (event.key === "ArrowDown" || event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        setOpen(true);
        const selectedIndex = menuOptions.findIndex((option) => option.value === selectedValue);
        setHighlightIndex(selectedIndex >= 0 ? selectedIndex : 0);
      }
    };

    const onMenuKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setHighlightIndex((current) => (current < menuOptions.length - 1 ? current + 1 : 0));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setHighlightIndex((current) => (current > 0 ? current - 1 : menuOptions.length - 1));
      }
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        const option = menuOptions[highlightIndex];
        if (option) {
          commitValue(option.value);
        }
      }
    };

    return (
      <div
        ref={rootRef}
        className={cn(
          "admin-dropdown",
          hasError && "admin-dropdown--error",
          isDisabled && "admin-dropdown--disabled",
          className
        )}
      >
        <select
          {...rest}
          ref={(node) => {
            selectRef.current = node;
            assignRef(ref, node);
          }}
          id={id}
          name={name}
          {...(isControlled ? { value: selectedValue } : { defaultValue })}
          disabled={isDisabled}
          className="admin-dropdown-native"
          tabIndex={-1}
          aria-hidden
          onChange={onChange}
          onBlur={onBlur}
        >
          {hasEmptyOption ? <option value="">{emptyLabel}</option> : null}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>

        <button
          ref={triggerRef}
          type="button"
          className={cn(
            "admin-dropdown-trigger",
            placeholderActive && "admin-dropdown-trigger--placeholder",
            open && "admin-dropdown-trigger--open"
          )}
          disabled={isDisabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-label={emptyLabel ?? "Select option"}
          onClick={() => !isDisabled && setOpen((current) => !current)}
          onBlur={handleBlur}
          onKeyDown={onTriggerKeyDown}
        >
          <span className="admin-dropdown-trigger-text">{selectedLabel}</span>
          <HiChevronDown className="admin-dropdown-chevron" aria-hidden />
        </button>

        <AdminFloatingMenuPortal
          open={open}
          style={menuPortalStyle}
          menuRef={menuPortalRef}
          dropdownSurface
        >
          <div className="admin-dropdown-menu-panel">
            {enableSearch ? (
              <div
                className="admin-dropdown-menu-search"
                onMouseDown={(event) => event.stopPropagation()}
              >
                <input
                  type="search"
                  className="admin-dropdown-menu-search-input"
                  value={searchValue}
                  placeholder={searchPlaceholder}
                  autoComplete="off"
                  spellCheck={false}
                  aria-label={searchPlaceholder}
                  onChange={(event) => onSearchChange?.(event.target.value)}
                  onKeyDown={(event) => event.stopPropagation()}
                />
              </div>
            ) : null}
            <ul
              id={listboxId}
              className="admin-dropdown-menu admin-dropdown-menu--floating"
              role="listbox"
              tabIndex={-1}
              onKeyDown={onMenuKeyDown}
            >
              {menuOptions.length === 0 ? (
                <li className="admin-dropdown-menu-empty" role="presentation">
                  {isLoading ? loadingLabel : menuEmptyMessage}
                </li>
              ) : (
                menuOptions.map((option, index) => {
                  const isSelected = option.value === selectedValue;
                  const isHighlighted = index === highlightIndex;
                  const isPlaceholderRow = option.value === "" && hasEmptyOption;
                  return (
                    <li
                      key={option.value === "" ? "__empty__" : option.value}
                      role="option"
                      aria-selected={isSelected}
                      className={cn(
                        "admin-dropdown-option",
                        isSelected && "admin-dropdown-option--selected",
                        isHighlighted && "admin-dropdown-option--highlighted",
                        isPlaceholderRow && "admin-dropdown-option--placeholder"
                      )}
                    >
                      <button
                        type="button"
                        className="admin-dropdown-option-btn"
                        onMouseEnter={() => setHighlightIndex(index)}
                        onClick={() => commitValue(option.value)}
                      >
                        <span className="admin-dropdown-option-label">{option.label}</span>
                        {isSelected && option.value !== "" ? (
                          <HiCheck className="admin-dropdown-option-check" aria-hidden />
                        ) : null}
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>
        </AdminFloatingMenuPortal>
      </div>
    );
  }
);