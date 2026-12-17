import { ApiError } from "@/lib/api/api-error";
import { useToastStore, type ToastVariant } from "@/stores/toast-store";

function getApiErrorMessage(error: unknown, fallback = "Something went wrong. Please try again."): string {
  if (error instanceof ApiError) {
    if (error.message) {
      return error.message;
    }
    if (error.status === 0) {
      return "Unable to reach the server. Check your connection.";
    }
    return fallback;
  }
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return fallback;
}

export function toast(message: string, variant: ToastVariant = "error") {
  useToastStore.getState().push(message, variant);
}

export function toastError(message: string) {
  toast(message, "error");
}

export function toastSuccess(message: string) {
  toast(message, "success");
}

export function showApiErrorToast(error: unknown, fallback?: string) {
  toastError(getApiErrorMessage(error, fallback));
}