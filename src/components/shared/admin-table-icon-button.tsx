"use client";

import type { ComponentProps } from "react";
import {
  AdminIconActionButton,
  type AdminIconActionTone,
} from "@/components/shared/admin-icon-actions";

export type AdminTableIconButtonTone = AdminIconActionTone;

interface AdminTableIconButtonProps extends ComponentProps<typeof AdminIconActionButton> {
  label: string;
  tone?: AdminTableIconButtonTone;
}

/** Table row icon action (uses shared {@link AdminIconActionButton}). */
export function AdminTableIconButton(props: AdminTableIconButtonProps) {
  return <AdminIconActionButton {...props} />;
}