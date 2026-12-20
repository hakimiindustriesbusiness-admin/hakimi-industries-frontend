"use client";

import { useId, type ChangeEvent, type ReactNode } from "react";
import { Dialog, type DialogProps } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils/cn";

/** Admin-themed modal shell (portal + theme tokens). Re-export of `Dialog` for app-wide use. */
export function AdminModal(props: DialogProps) {
  return <Dialog {...props} />;
}

export type AdminModalSize = DialogProps["size"];

interface AdminModalFooterProps {
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  confirmDisabled?: boolean;
  confirmVariant?: "primary" | "danger";
  className?: string;
}

export function AdminModalFooter({
  onCancel,
  onConfirm,
  cancelLabel = "Cancel",
  confirmLabel = "Apply",
  isLoading = false,
  confirmDisabled = false,
  confirmVariant = "primary",
  className,
}: AdminModalFooterProps) {
  return (
    <div className={cn("admin-modal-footer-actions", className)}>
      <Button variant="outline" className="admin-modal-footer-btn" onClick={onCancel}>
        {cancelLabel}
      </Button>
      <Button
        variant={confirmVariant}
        className={cn("admin-modal-footer-btn", confirmVariant === "primary" && "admin-list-primary-action")}
        isLoading={isLoading}
        disabled={confirmDisabled}
        onClick={onConfirm}
      >
        {confirmLabel}
      </Button>
    </div>
  );
}

interface AdminModalSectionProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
}

export function AdminModalSection({ title, description, children, className }: AdminModalSectionProps) {
  return (
    <section className={cn("admin-modal-section", className)}>
      {(title || description) && (
        <div className="admin-modal-section-heading">
          {title && <h3 className="admin-modal-section-title">{title}</h3>}
          {description && <p className="admin-modal-section-description">{description}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

export interface AdminModalFilterOption<T extends string = string> {
  value: T;
  label: string;
}

/** Filter field select — native `<select>` for reliable behavior inside modals. */
export function AdminModalFilterSelect<T extends string>({
  label,
  value,
  options,
  onChange,
  className,
}: {
  label: string;
  value: T;
  options: AdminModalFilterOption<T>[];
  onChange: (value: T) => void;
  className?: string;
}) {
  const fieldId = useId();

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onChange(event.target.value as T);
  };

  return (
    <div className={cn("admin-modal-filter-field", className)}>
      <label htmlFor={fieldId} className="admin-modal-filter-label">
        {label}
      </label>
      <Select
        id={fieldId}
        className="admin-modal-filter-native-select"
        value={value}
        onChange={handleChange}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

interface AdminFiltersModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: () => void;
  title?: string;
  confirmLabel?: string;
  headerIcon?: ReactNode;
  children: ReactNode;
}

interface AdminConfirmModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  headerIcon?: ReactNode;
  children?: ReactNode;
  onCancel: () => void;
  onConfirm: () => void;
  cancelLabel?: string;
  confirmLabel?: string;
  isLoading?: boolean;
  confirmDisabled?: boolean;
  confirmVariant?: "primary" | "danger";
}

/** Body copy for `AdminConfirmModal` (single style for all confirmation dialogs). */
export function AdminConfirmMessage({
  lead,
  detail,
}: {
  lead: ReactNode;
  /** Optional second line; prefer a single `lead` sentence when possible. */
  detail?: ReactNode;
}) {
  return (
    <div className="admin-modal-confirm-message">
      <p className="admin-modal-confirm-message-lead">{lead}</p>
      {detail != null && detail !== false && (
        <p className="admin-modal-confirm-message-detail">{detail}</p>
      )}
    </div>
  );
}

/** Confirmation modal shell (same chrome as filters — header icon, white body, gold actions). */
export function AdminConfirmModal({
  open,
  onOpenChange,
  title,
  description,
  headerIcon,
  children,
  onCancel,
  onConfirm,
  cancelLabel = "Cancel",
  confirmLabel = "Confirm",
  isLoading = false,
  confirmDisabled = false,
  confirmVariant = "primary",
}: AdminConfirmModalProps) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={title}
      description={description}
      panelClassName="admin-modal-panel--confirm"
      headerIcon={headerIcon}
      footer={
        <AdminModalFooter
          onCancel={onCancel}
          onConfirm={onConfirm}
          cancelLabel={cancelLabel}
          confirmLabel={confirmLabel}
          isLoading={isLoading}
          confirmDisabled={confirmDisabled}
          confirmVariant={confirmVariant}
        />
      }
    >
      {children}
    </AdminModal>
  );
}

/** Filter modal shell (title, apply/cancel, themed body) — use with `AdminModalFilterSelect`. */
export function AdminFiltersModal({
  open,
  onOpenChange,
  onApply,
  title = "Filters",
  confirmLabel = "Apply",
  headerIcon,
  children,
}: AdminFiltersModalProps) {
  return (
    <AdminModal
      open={open}
      onOpenChange={onOpenChange}
      size="sm"
      title={title}
      panelClassName="admin-modal-panel--filters"
      headerIcon={headerIcon}
      footer={
        <AdminModalFooter
          onCancel={() => onOpenChange(false)}
          onConfirm={onApply}
          confirmLabel={confirmLabel}
        />
      }
    >
      {children}
    </AdminModal>
  );
}