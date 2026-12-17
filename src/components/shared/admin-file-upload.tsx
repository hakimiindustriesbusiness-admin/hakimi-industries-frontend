"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { HiOutlineArrowUpTray, HiOutlineXMark } from "react-icons/hi2";
import { cn } from "@/lib/utils/cn";

import {
  PROFILE_IMAGE_ACCEPT_ATTR,
  PROFILE_IMAGE_ACCEPTED_TYPES,
  PROFILE_IMAGE_MAX_MB,
} from "@/lib/constants/profile-image.constants";

const DEFAULT_ACCEPT = PROFILE_IMAGE_ACCEPT_ATTR;

export interface AdminFileUploadProps {
  accept?: string;
  value?: File | null;
  onChange: (file: File | null) => void;
  existingPreviewUrl?: string | null;
  disabled?: boolean;
  className?: string;
  label?: string;
  hint?: string;
  /** When false, inline error is hidden (parent `FormField` shows schema errors). Local pick errors still show. */
  showExternalError?: boolean;
  error?: string;
  maxSizeMb?: number;
}

/** Shared image/file picker with preview (admin create / edit forms). */
export function AdminFileUpload({
  accept = DEFAULT_ACCEPT,
  value = null,
  onChange,
  existingPreviewUrl,
  disabled = false,
  className,
  label = "Upload photo",
  hint = `JPG, PNG, or WebP. Max ${PROFILE_IMAGE_MAX_MB} MB.`,
  error,
  showExternalError = true,
  maxSizeMb = PROFILE_IMAGE_MAX_MB,
}: AdminFileUploadProps) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [localError, setLocalError] = useState<string | null>(null);

  const objectPreview = useMemo(() => {
    if (!value) return null;
    return URL.createObjectURL(value);
  }, [value]);

  useEffect(() => {
    if (!objectPreview) return;
    return () => URL.revokeObjectURL(objectPreview);
  }, [objectPreview]);

  const imageSrc = objectPreview ?? (!value ? existingPreviewUrl : null);
  const displayError = localError ?? (showExternalError ? error : undefined);

  const handleFile = (file: File | null) => {
    setLocalError(null);
    if (!file) {
      onChange(null);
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
    onChange(file);
  };

  const clear = () => {
    setLocalError(null);
    onChange(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className={cn("admin-file-upload", disabled && "admin-file-upload--disabled", className)}>
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={accept}
        className="admin-file-upload-input"
        disabled={disabled}
        onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
      />

      <div className="admin-file-upload-layout">
        <div className="admin-file-upload-preview">
          {imageSrc ? (
            // eslint-disable-next-line @next/next/no-img-element -- blob / external avatar URLs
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
          {value?.name ? <span className="admin-file-upload-filename">{value.name}</span> : null}
          <div className="admin-file-upload-actions">
            <label htmlFor={inputId} className="admin-file-upload-choose">
              {imageSrc ? "Replace" : "Choose file"}
            </label>
            {(value || imageSrc) && !disabled ? (
              <button type="button" className="admin-file-upload-clear" onClick={clear}>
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