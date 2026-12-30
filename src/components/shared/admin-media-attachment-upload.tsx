"use client";

import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import {
  HiOutlineArrowUpTray,
  HiOutlineDocumentText,
  HiOutlinePhoto,
  HiOutlineXMark,
} from "react-icons/hi2";
import { Spinner } from "@/components/ui/spinner";
import {
  MEDIA_ACCEPTED_DOCUMENT_TYPES,
  MEDIA_ACCEPTED_IMAGE_TYPES,
  MEDIA_ATTACHMENT_ACCEPT_ATTR,
  mediaUploadMaxSizeMb,
  type MediaModule,
} from "@/lib/constants/media.constants";
import { replaceMediaUpload, mediaService } from "@/lib/services/media.service";
import { ApiError } from "@/lib/api/api-error";
import type { StoredMediaObject } from "@/types/media.types";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import { cn } from "@/lib/utils/cn";

const IMAGE_FILE_PATTERN = /\.(jpe?g|png|webp)$/i;

export interface AdminMediaAttachmentUploadChangeMeta {
  clearedPersisted?: boolean;
  pickedFileName?: string;
  mimeType?: string;
  fileSize?: number;
}

export interface AdminMediaAttachmentUploadProps {
  module: MediaModule;
  value?: StoredMediaObject | null;
  onChange: (value: StoredMediaObject | null, meta?: AdminMediaAttachmentUploadChangeMeta) => void;
  persistedObjectKey?: string | null;
  existingPreviewUrl?: string | null;
  displayFileName?: string | null;
  disabled?: boolean;
  className?: string;
  label?: string;
  hint?: string;
  showExternalError?: boolean;
  error?: string;
  hasError?: boolean;
  maxSizeMb?: number;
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

function isImageMime(type: string): boolean {
  return (MEDIA_ACCEPTED_IMAGE_TYPES as readonly string[]).includes(type);
}

function isDocumentMime(type: string): boolean {
  return (MEDIA_ACCEPTED_DOCUMENT_TYPES as readonly string[]).includes(type);
}

function isImageFile(file: File): boolean {
  if (isImageMime(file.type)) return true;
  return IMAGE_FILE_PATTERN.test(file.name);
}

function isAcceptedAttachment(file: File): boolean {
  if (isImageFile(file)) return true;
  if (isDocumentMime(file.type)) return true;
  return /\.(pdf|docx?|xlsx?|txt)$/i.test(file.name);
}

function isImageAttachmentKey(keyOrName: string): boolean {
  return IMAGE_FILE_PATTERN.test(keyOrName);
}

export function AdminMediaAttachmentUpload({
  module,
  value = null,
  onChange,
  persistedObjectKey,
  existingPreviewUrl,
  displayFileName,
  disabled = false,
  className,
  label,
  hint,
  error,
  hasError = false,
  showExternalError = true,
  maxSizeMb,
  previewSize = "large",
}: AdminMediaAttachmentUploadProps) {
  const resolvedMaxSizeMb = maxSizeMb ?? mediaUploadMaxSizeMb(module);
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [localPreviewUrl, setLocalPreviewUrl] = useState<string | null>(null);
  const [previewIsImage, setPreviewIsImage] = useState(true);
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
  const persistedLabel = displayFileName?.trim() || (persistedObjectKey ? basenameFromKey(persistedObjectKey) : "");
  const valueLooksLikeImage = value?.key ? isImageAttachmentKey(value.key) : persistedLabel ? isImageAttachmentKey(persistedLabel) : true;

  const remotePreviewUrl = (() => {
    if (!valueLooksLikeImage) return null;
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

  const imageSrc = previewIsImage ? (localPreviewUrl ?? remotePreviewUrl) : null;
  const hasUploadedFile = Boolean(value?.key || imageSrc || (!valueLooksLikeImage && value?.key));
  const showDocumentPreview = Boolean(
    value?.key && !imageSrc && (!valueLooksLikeImage || (!previewIsImage && !localPreviewUrl))
  );

  const displayError = localError ?? (showExternalError ? error : undefined);
  const controlsDisabled = disabled || isBusy;

  const keysToRemoveBeforeUpload = (): string[] => {
    const keys: string[] = [];
    if (persistedObjectKey) keys.push(persistedObjectKey);
    if (value?.key && value.key !== persistedObjectKey) keys.push(value.key);
    return [...new Set(keys)];
  };

  const handleFile = async (file: File | null) => {
    setLocalError(null);
    if (!file) return;

    const maxBytes = resolvedMaxSizeMb * 1024 * 1024;
    if (file.size > maxBytes) {
      setLocalError(`File must be ${resolvedMaxSizeMb} MB or smaller.`);
      return;
    }
    if (!isAcceptedAttachment(file)) {
      setLocalError("Use an image (JPG, PNG, WebP) or document (PDF, Word, Excel, TXT).");
      return;
    }

    const fileIsImage = isImageFile(file);
    setPreviewIsImage(fileIsImage);
    setLastPickedName(file.name);
    setLastPickedSize(file.size);
    if (fileIsImage) {
      replaceLocalPreview(setLocalPreviewUrl, URL.createObjectURL(file));
    } else {
      replaceLocalPreview(setLocalPreviewUrl, null);
    }

    setIsBusy(true);
    try {
      const response = await replaceMediaUpload({
        file,
        module,
        removeObjectKeys: keysToRemoveBeforeUpload(),
      });
      onChange(response.data, {
        clearedPersisted: Boolean(persistedObjectKey),
        pickedFileName: file.name,
        mimeType: file.type || undefined,
        fileSize: file.size,
      });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to upload file. Please try again.";
      setLocalError(message);
    } finally {
      setIsBusy(false);
      if (inputRef.current) inputRef.current.value = "";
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
      if (inputRef.current) inputRef.current.value = "";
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
            : "Unable to remove file. Please try again.";
      setLocalError(message);
    } finally {
      setIsBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  const resolvedName =
    lastPickedName ??
    (displayFileName?.trim() ||
      (value?.key
        ? basenameFromKey(value.key)
        : persistedObjectKey
          ? basenameFromKey(persistedObjectKey)
          : null));

  const sizeLabel =
    lastPickedSize != null
      ? formatMegabytes(lastPickedSize)
      : value?.key
        ? "Uploaded"
        : null;

  const showFileState = hasUploadedFile || showDocumentPreview;

  return (
    <div
      className={cn(
        "admin-media-upload admin-media-upload--attachment",
        previewSize === "large" && "admin-media-upload--large",
        controlsDisabled && "admin-media-upload--disabled",
        className
      )}
    >
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={MEDIA_ATTACHMENT_ACCEPT_ATTR}
        className="admin-media-upload-input"
        disabled={controlsDisabled}
        aria-invalid={hasError || Boolean(displayError)}
        onChange={(e) => void handleFile(e.target.files?.[0] ?? null)}
      />

      <div
        className={cn(
          "admin-media-upload-card",
          showFileState && "admin-media-upload-card--has-image",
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
            <div
              className={cn(
                "admin-media-upload-placeholder",
                showDocumentPreview && "admin-media-upload-placeholder--document"
              )}
              aria-hidden
            >
              {showDocumentPreview ? (
                <HiOutlineDocumentText className="admin-media-upload-placeholder-icon" />
              ) : (
                <HiOutlinePhoto className="admin-media-upload-placeholder-icon" />
              )}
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

          <ul className="admin-media-upload-specs" aria-label="File requirements">
            <li>Image or PDF, Word, Excel, TXT</li>
            <li>Max {resolvedMaxSizeMb} MB</li>
          </ul>

          {resolvedName ? (
            <div className="admin-media-upload-file-meta">
              <span className="admin-media-upload-file-name">{resolvedName}</span>
              {sizeLabel ? <span className="admin-media-upload-file-size">{sizeLabel}</span> : null}
            </div>
          ) : null}

          <div className="admin-media-upload-actions">
            <label htmlFor={inputId} className="admin-media-upload-btn admin-media-upload-btn--primary">
              <HiOutlineArrowUpTray className="h-4 w-4" aria-hidden />
              {showFileState ? "Replace file" : "Upload file"}
            </label>
            {showFileState && !controlsDisabled ? (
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