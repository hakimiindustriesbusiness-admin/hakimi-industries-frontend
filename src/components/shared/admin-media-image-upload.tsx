"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { HiOutlineArrowUpTray, HiOutlinePhoto, HiOutlineXMark } from "react-icons/hi2";
import { Spinner } from "@/components/ui/spinner";
import {
  PROFILE_IMAGE_ACCEPT_ATTR,
  PROFILE_IMAGE_ACCEPTED_TYPES,
  PROFILE_IMAGE_MAX_MB,
} from "@/lib/constants/profile-image.constants";
import {
  MEDIA_MAX_MB,
  MEDIA_MODULES,
  type MediaModule,
} from "@/lib/constants/media.constants";
import { replaceMediaUpload, mediaService } from "@/lib/services/media.service";
import { ApiError } from "@/lib/api/api-error";
import type { StoredMediaObject } from "@/types/media.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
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
  hasError?: boolean;
  maxSizeMb?: number;
  /** Larger thumbnail for record edit screens. */
  previewSize?: "default" | "large";
}

function basenameFromKey(key: string): string {
  const parts = key.split("/");
  return parts[parts.length - 1] ?? key;
}

function replaceLocalPreview(
  setPreview: Dispatch<SetStateAction<string | null>>,
  next: string | null
) {
  setPreview((current) => {
    if (current) {
      URL.revokeObjectURL(current);
    }
    return next;
  });
}

function formatMegabytes(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  if (mb >= 0.1) {
    return `${mb.toFixed(mb >= 10 ? 0 : 1)} MB`;
  }
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function defaultMaxSizeMbForModule(module: MediaModule): number {
  if (
    module === MEDIA_MODULES.categories ||
    module === MEDIA_MODULES.products ||
    module === MEDIA_MODULES.logo
  ) {
    return MEDIA_MAX_MB;
  }
  return PROFILE_IMAGE_MAX_MB;
}

export function AdminMediaImageUpload({
  module,
  value = null,
  onChange,
  persistedObjectKey,
  existingPreviewUrl,
  disabled = false,
  className,
  label,
  hint,
  error,
  hasError = false,
  showExternalError = true,
  maxSizeMb,
  previewSize = "default",
}: AdminMediaImageUploadProps) {
  const resolvedMaxSizeMb = maxSizeMb ?? defaultMaxSizeMbForModule(module);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [lastPickedName, setLastPickedName] = useState<string | null>(null);
  const [lastPickedSize, setLastPickedSize] = useState<number | null>(null);

  useEffect(() => {
    return () => {
      if (localPreviewUrl) {
        URL.revokeObjectURL(localPreviewUrl);
      }
    };
  }, [localPreviewUrl]);

  const showPersistedPreview = !value && !!existingPreviewUrl;
  const remotePreviewUrl = (() => {
    if (value?.key) {
      return resolveMediaDisplayUrl(value);
    }
    if (showPersistedPreview && existingPreviewUrl && persistedObjectKey) {
      return resolveMediaDisplayUrl({ key: persistedObjectKey, url: existingPreviewUrl });
    }
    if (showPersistedPreview && existingPreviewUrl) {
      return existingPreviewUrl;
    }
    return null;
  })();
  const imageSrc = localPreviewUrl ?? remotePreviewUrl;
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

    const maxBytes = resolvedMaxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setLocalError(`Image must be ${resolvedMaxSizeMb} MB or smaller.`);
      return;
    }
    if (!(PROFILE_IMAGE_ACCEPTED_TYPES as readonly string[]).includes(file.type)) {
      setLocalError("Use a JPG, PNG, or WebP image.");
      return;
    }

    setLastPickedName(file.name);
    setLastPickedSize(file.size);
    replaceLocalPreview(setLocalPreviewUrl, URL.createObjectURL(file));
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
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to upload image. Please try again.";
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
      replaceLocalPreview(setLocalPreviewUrl, null);
      setLastPickedName(null);
      setLastPickedSize(null);
      onChange(null);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
      return;
    }

    setIsBusy(true);
    try {
      await mediaService.delete({ objectKey: keyToDelete });
      replaceLocalPreview(setLocalPreviewUrl, null);
      setLastPickedName(null);
      setLastPickedSize(null);
      onChange(null, { clearedPersisted: clearingPersisted });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to remove image. Please try again.";
      setLocalError(message);
    } finally {
      setIsBusy(false);
      if (inputRef.current) {
        inputRef.current.value = "";
      }
    }
  };

  const displayName =
    lastPickedName ??
    (value?.key
      ? basenameFromKey(value.key)
      : persistedObjectKey
        ? basenameFromKey(persistedObjectKey)
        : null);

  const sizeLabel =
    lastPickedSize != null
      ? formatMegabytes(lastPickedSize)
      : value?.key
        ? "Uploaded"
        : null;

  return (
    <div
      className={cn(
        "admin-media-upload",
        previewSize === "large" && "admin-media-upload--large",
        controlsDisabled && "admin-media-upload--disabled",
        className
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={PROFILE_IMAGE_ACCEPT_ATTR}
        className="admin-media-upload-input"
        disabled={controlsDisabled}
        aria-invalid={hasError || Boolean(displayError)}
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />

      <div
        className={cn(
          "admin-media-upload-card",
          imageSrc && "admin-media-upload-card--has-image",
          (hasError || displayError) && "admin-media-upload-card--error"
        )}
      >
        <div
          className={cn(
            "admin-media-upload-preview",
            isBusy && "admin-media-upload-preview--busy"
          )}
          aria-busy={isBusy}
        >
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob / CDN URLs
            <img src={imageSrc} alt="" className="admin-media-upload-image" />
          ) : (
            <div className="admin-media-upload-placeholder" aria-hidden>
              <HiOutlinePhoto className="admin-media-upload-placeholder-icon" />
            </div>
          )}
          {isBusy ? (
            <div className="admin-media-upload-preview-overlay">
              <Spinner className="h-6 w-6 text-[var(--admin-muted)]" />
            </div>
          ) : null}
        </div>

        <div className="admin-media-upload-body">
          {label ? <p className="admin-media-upload-title">{label}</p> : null}
          {hint ? <p className="admin-media-upload-hint">{hint}</p> : null}

          <ul className="admin-media-upload-specs" aria-label="Image requirements">
            <li>JPG, PNG, WebP</li>
            <li>Max {resolvedMaxSizeMb} MB</li>
          </ul>

          {displayName ? (
            <div className="admin-media-upload-file-meta">
              <span className="admin-media-upload-file-name">{displayName}</span>
              {sizeLabel ? <span className="admin-media-upload-file-size">{sizeLabel}</span> : null}
            </div>
          ) : null}

          <div className="admin-media-upload-actions">
            <label htmlFor={inputId} className="admin-media-upload-btn admin-media-upload-btn--primary">
              <HiOutlineArrowUpTray className="h-4 w-4" aria-hidden />
              {imageSrc ? "Replace photo" : "Upload photo"}
            </label>
            {(value || imageSrc) && !controlsDisabled ? (
              <button
                type="button"
                className="admin-media-upload-btn admin-media-upload-btn--ghost"
                onClick={() => void clear()}
              >
                <HiOutlineXMark className="h-4 w-4" aria-hidden />
                Remove
              </button>
            ) : null}
          </div>
        </div>
      </div>

      {displayError ? <p className="admin-media-upload-error">{displayError}</p> : null}
    </div>
  );
}