"use client";

import { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  HiOutlineCheckCircle,
  HiOutlineExclamationTriangle,
  HiOutlineInformationCircle,
  HiOutlineXMark,
} from "react-icons/hi2";
import { useToastStore, type ToastItem, type ToastVariant } from "@/stores/toast-store";
import { cn } from "@/lib/utils/cn";

const variantConfig: Record<
  ToastVariant,
  { icon: typeof HiOutlineExclamationTriangle; className: string }
> = {
  error: { icon: HiOutlineExclamationTriangle, className: "app-toast--error" },
  success: { icon: HiOutlineCheckCircle, className: "app-toast--success" },
  info: { icon: HiOutlineInformationCircle, className: "app-toast--info" },
};

function ToastCard({ toast, onDismiss }: { toast: ToastItem; onDismiss: (id: string) => void }) {
  const { icon: Icon, className } = variantConfig[toast.variant];

  return (
    <div role="alert" className={cn("app-toast", className)}>
      <Icon className="app-toast__icon shrink-0" aria-hidden />
      <p className="app-toast__message">{toast.message}</p>
      <button
        type="button"
        className="app-toast__dismiss"
        aria-label="Dismiss notification"
        onClick={() => onDismiss(toast.id)}
      >
        <HiOutlineXMark className="h-4 w-4" aria-hidden />
      </button>
    </div>
  );
}

function subscribeToClientMount() {
  return () => {};
}

function getClientSnapshot() {
  return true;
}

function getServerSnapshot() {
  return false;
}

export function Toaster() {
  const mounted = useSyncExternalStore(subscribeToClientMount, getClientSnapshot, getServerSnapshot);
  const toasts = useToastStore((state) => state.toasts);
  const dismiss = useToastStore((state) => state.dismiss);

  if (!mounted) {
    return null;
  }

  return createPortal(
    <div className="app-toaster" aria-live="polite" aria-atomic="false">
      {toasts.map((toast) => (
        <ToastCard key={toast.id} toast={toast} onDismiss={dismiss} />
      ))}
    </div>,
    document.body
  );
}