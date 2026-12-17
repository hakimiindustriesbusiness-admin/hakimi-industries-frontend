"use client";

import { useId, useRef, useState } from "react";
import { HiOutlineArrowUpTray, HiOutlineXMark } from "react-icons/hi2";
import { Spinner } from "@/components/ui/spinner";
import {
  PROFILE_IMAGE_ACCEPT_ATTR,
  PROFILE_IMAGE_ACCEPTED_TYPES,
  PROFILE_IMAGE_MAX_MB,
} from "@/lib/constants/profile-image.constants";
import type { MediaModule } from "@/lib/constants/media.constants";
import { replaceMediaUpload, mediaService } from "@/lib/services/media.service";
import { ApiError } from "@/lib/api/api-error";
import type { StoredMediaObject } from "@/types/media.types";
import { cn } from "@/lib/utils/cn";

export interface AdminMediaImageUploadChangeMeta {
  /** A persisted (server) image was removed from storage. */
  clearedPersisted?: boolean;
}

export interface AdminMediaImageUploadProps {
  module: MediaModule;
  value?: StoredMediaObject | null;
  onChange: (value: StoredMediaObject | null, meta?: AdminMediaImageUploadChangeMeta) => void;
  /** Object key already saved on the record (edit flows). Deleted before replace / on remove. */
  persistedObjectKey?: string | null;
  existingPreviewUrl?: string | null;
  disabled?: boolean;
  className?: string;
  label?: string;
  hint?: string;
  showExternalError?: boolean;
  error?: string;
  maxSizeMb?: number;
}

function basenameFromKey(key: string): string {
  const parts = key.split("/");
  return parts[parts.length - 1] ?? key;
}

export function AdminMediaImageUpload({
  module,
  value = null,
  onChange,
  persistedObjectKey,
  existingPreviewUrl,
  disabled = false,
  className,
  label = "Upload photo",
  hint = `JPG, PNG, or WebP. Max ${PROFILE_IMAGE_MAX_MB} MB.`,
  error,
  showExternalError = true,
  maxSizeMb = PROFILE_IMAGE_MAX_MB,
}: AdminMediaImageUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);

  const showPersistedPreview = !value && !!existingPreviewUrl;
  const imageSrc = value?.url ?? (showPersistedPreview ? existingPreviewUrl : null);
  const displayError = localError ?? (showExternalError ? error : undefined);
  const controlsDisabled = disabled || isBusy;

  const keysToRemoveBeforeUpload = (): string[] => {
    const keys: string[] = [];
    if (persistedObjectKey) {
      keys.push(persistedObjectKey);
    }
    if (value?.key && value.key !== persistedObjectKey) {
      keys.push(value.key);
    }
    return [...new Set(keys)];
  };

  const handleFile = async (file: File | null) => {
    setLocalError(null);
    if (!file) {
      return;
    }

    const maxBytes = maxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setLocalError(`File must be ${maxSizeMb} MB or smaller.`);
      return;
    }
    if (!(PROFILE_IMAGE_ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
      setLocalError("Use JPG, PNG, or WebP.");
      return;
    }

    setIsBusy(true);
    try {
      const response = await replaceMediaUpload({
        file,
        module,
        removeObjectKeys: keysToRemoveBeforeUpload(),
      });
      const hadPersisted = Boolean(persistedObjectKey);
      onChange(response.data, { clearedPersisted: hadPersisted });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Unable to upload image. Please try again.";
      setLocalError(message);
    } finally {
      setIsBusy(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const clear = async () => {
    setLocalError(null);
    const keyToDelete = value?.key ?? persistedObjectKey;
    const clearingPersisted = Boolean(persistedObjectKey && !value?.key);

    if (!keyToDelete) {
      onChange(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }

    setIsBusy(true);
    try {
      await mediaService.delete({ objectKey: keyToDelete });
      onChange(null, { clearedPersisted: clearingPersisted });
    } catch (err) {
      const message =
        err instanceof ApiError ? err.message : "Unable to remove image. Please try again.";
      setLocalError(message);
    } finally {
      setIsBusy(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const displayName = value?.key
    ? basenameFromKey(value.key)
    : persistedObjectKey
      ? basenameFromKey(persistedObjectKey)
      : null;

  return (
    <div className={cn("admin-file-upload", controlsDisabled && "admin-file-upload--disabled", className)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={PROFILE_IMAGE_ACCEPT_ATTR}
        className="admin-file-upload-input"
        disabled={controlsDisabled}
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />

      <div className="admin-file-upload-layout">
        <div className="admin-file-upload-preview">
          {isBusy ? (
            <div className="admin-file-upload-placeholder" aria-busy="true">
              <Spinner className="h-6 w-6 text-[var(--admin-muted)]" />
            </div>
          ) : imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob / CDN URLs
            <img src={imageSrc} alt="" className="admin-file-upload-image" />
          ) : (
            <div className="admin-file-upload-placeholder" aria-hidden>
              <HiOutlineArrowUpTray className="h-6 w-6" />
            </div>
          )}
        </div>

        <div className="admin-file-upload-meta">
          {label ? <span className="admin-file-upload-label">{label}</span> : null}
          {hint ? <span className="admin-file-upload-hint">{hint}</span> : null}
          {displayName ? <span className="admin-file-upload-filename">{displayName}</span> : null}
          <div className="admin-file-upload-actions">
            <label htmlFor={inputId} className="admin-file-upload-choose">
              {imageSrc ? "Replace" : "Choose file"}
            </label>
            {(value || imageSrc) && !controlsDisabled ? (
              <button type="button" className="admin-file-upload-clear" onClick={() => void clear()}>
                <HiOutlineXMark className="h-4 w-4" aria-hidden />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {displayError ? <p className="admin-file-upload-error">{displayError}</p> : null}
    </div>
  );
}