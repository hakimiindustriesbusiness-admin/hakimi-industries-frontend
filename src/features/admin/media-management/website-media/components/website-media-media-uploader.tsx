"use client";

import { useRef, useState } from "react";
import {
  HiOutlineArrowUpTray,
  HiOutlineFilm,
  HiOutlinePhoto,
  HiOutlineXMark,
} from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { websiteMediaService } from "@/features/admin/media-management/website-media/services/website-media.service";
import type { WebsiteMediaSlideMedia } from "@/features/admin/media-management/website-media/types/website-media.types";
import { ApiError } from "@/lib/api/api-error";
import { MEDIA_IMAGE_ACCEPT_ATTR } from "@/lib/constants/media.constants";
import { cn } from "@/lib/utils/cn";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";

const VIDEO_ACCEPT = "video/mp4,video/webm";

interface WebsiteMediaMediaUploaderProps {
  mediaKind: "image" | "video";
  value: WebsiteMediaSlideMedia | null;
  previewUrl?: string | null;
  thumbnailPreviewUrl?: string | null;
  thumbnailValue?: string | null;
  onMediaChange: (
    media: WebsiteMediaSlideMedia | null,
    previews?: { storageUrl?: string | null; thumbnailUrl?: string | null }
  ) => void;
  disabled?: boolean;
  label?: string;
  variant?: "default" | "compact";
  /** Carousel slides — show separate Add image / Add video actions. */
  allowImageAndVideo?: boolean;
}

function formatSize(bytes: number): string {
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function WebsiteMediaMediaUploader({
  mediaKind,
  value,
  previewUrl,
  thumbnailPreviewUrl,
  thumbnailValue,
  onMediaChange,
  disabled,
  label,
  variant = "default",
  allowImageAndVideo = false,
}: WebsiteMediaMediaUploaderProps) {
  const imageInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const thumbInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isThumbUploading, setIsThumbUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeKind: "image" | "video" =
    value?.mediaType === "video" ? "video" : value?.mediaType === "image" ? "image" : mediaKind;

  const displayUrl =
    previewUrl ||
    (value?.storageKey
      ? resolveMediaDisplayUrl({ key: value.storageKey, url: previewUrl ?? undefined })
      : null);

  const thumbUrl =
    thumbnailPreviewUrl ||
    (thumbnailValue
      ? resolveMediaDisplayUrl({ key: thumbnailValue, url: thumbnailPreviewUrl ?? undefined })
      : null);

  async function handleFile(
    file: File,
    kind: "image" | "video",
    purpose: "media" | "poster" = "media"
  ) {
    setError(null);
    if (purpose === "poster") setIsThumbUploading(true);
    else setIsUploading(true);
    try {
      const uploaded = await websiteMediaService.uploadFile(file, kind);
      const preview = resolveMediaDisplayUrl({ key: uploaded.storageKey });
      if (purpose === "poster") {
        onMediaChange(
          value
            ? { ...value, thumbnailKey: uploaded.storageKey }
            : null,
          { storageUrl: displayUrl, thumbnailUrl: preview }
        );
        return;
      }
      if (kind === "video") {
        onMediaChange(
          {
            mediaType: "video",
            originalName: uploaded.originalName,
            fileName: uploaded.fileName,
            storageKey: uploaded.storageKey,
            thumbnailKey: value?.thumbnailKey ?? null,
            mimeType: uploaded.mimeType,
            fileSize: uploaded.fileSize,
            width: value?.width ?? null,
            height: value?.height ?? null,
            duration: value?.duration ?? null,
          },
          { storageUrl: preview, thumbnailUrl: thumbUrl }
        );
        return;
      }
      onMediaChange(
        {
          mediaType: "image",
          originalName: uploaded.originalName,
          fileName: uploaded.fileName,
          storageKey: uploaded.storageKey,
          thumbnailKey: null,
          mimeType: uploaded.mimeType,
          fileSize: uploaded.fileSize,
          width: null,
          height: null,
          duration: null,
        },
        { storageUrl: preview, thumbnailUrl: purpose === "media" ? null : thumbUrl }
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed.");
    } finally {
      setIsUploading(false);
      setIsThumbUploading(false);
    }
  }

  const showImageAction = allowImageAndVideo || mediaKind === "image";
  const showVideoAction = allowImageAndVideo || mediaKind === "video";
  const showPoster = activeKind === "video" && (mediaKind === "video" || value?.mediaType === "video");

  if (variant === "compact") {
    return (
      <div className="admin-website-media-uploader admin-website-media-uploader--compact">
        {label ? (
          <span className="admin-website-media-layout-field-label">{label}</span>
        ) : null}
        <div className="admin-website-media-uploader__compact-row">
          <div className="admin-website-media-uploader__compact-preview">
            {displayUrl ? (
              activeKind === "video" && value?.storageKey ? (
                <video src={displayUrl} className="admin-website-media-uploader__compact-video" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={displayUrl} alt="" className="admin-website-media-uploader__compact-image" />
              )
            ) : (
              <span className="admin-website-media-uploader__compact-placeholder">
                <HiOutlinePhoto className="h-6 w-6" aria-hidden />
                No file
              </span>
            )}
          </div>
          <div className="admin-website-media-uploader__compact-actions">
            {showImageAction ? (
              <Button
                type="button"
                size="sm"
                variant={value?.mediaType === "image" || (!value && mediaKind === "image") ? "primary" : "outline"}
                disabled={disabled || isUploading}
                onClick={() => imageInputRef.current?.click()}
              >
                {isUploading && activeKind === "image" ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <HiOutlinePhoto className="h-4 w-4" aria-hidden />
                )}
                {value?.mediaType === "image" ? "Change image" : "Add image"}
              </Button>
            ) : null}
            {showVideoAction ? (
              <Button
                type="button"
                size="sm"
                variant={value?.mediaType === "video" || (!value && mediaKind === "video") ? "primary" : "outline"}
                disabled={disabled || isUploading}
                onClick={() => videoInputRef.current?.click()}
              >
                {isUploading && activeKind === "video" ? (
                  <Spinner className="h-4 w-4" />
                ) : (
                  <HiOutlineFilm className="h-4 w-4" aria-hidden />
                )}
                {value?.mediaType === "video" ? "Change video" : "Add video"}
              </Button>
            ) : null}
            {value ? (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                disabled={disabled || isUploading}
                onClick={() => onMediaChange(null, { storageUrl: null, thumbnailUrl: null })}
              >
                <HiOutlineXMark className="h-4 w-4" aria-hidden />
                Remove
              </Button>
            ) : null}
            {value ? (
              <p className="admin-form-hint admin-website-media-uploader__compact-meta">
                {value.originalName} · {formatSize(value.fileSize)}
              </p>
            ) : null}
          </div>
        </div>
        {showPoster ? (
          <div className="admin-website-media-uploader__compact-poster">
            <div className="admin-website-media-uploader__compact-preview admin-website-media-uploader__compact-preview--small">
              {thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumbUrl} alt="" className="admin-website-media-uploader__compact-image" />
              ) : (
                <span className="admin-website-media-uploader__compact-placeholder">Poster</span>
              )}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={disabled || isThumbUploading || !value}
              onClick={() => thumbInputRef.current?.click()}
            >
              {isThumbUploading ? (
                <Spinner className="h-4 w-4" />
              ) : (
                <HiOutlinePhoto className="h-4 w-4" aria-hidden />
              )}
              {thumbnailValue ? "Change poster" : "Add poster image"}
            </Button>
          </div>
        ) : null}
        <input
          ref={imageInputRef}
          type="file"
          className="sr-only"
          accept={MEDIA_IMAGE_ACCEPT_ATTR}
          disabled={disabled || isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file, "image", "media");
          }}
        />
        <input
          ref={videoInputRef}
          type="file"
          className="sr-only"
          accept={VIDEO_ACCEPT}
          disabled={disabled || isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file, "video", "media");
          }}
        />
        <input
          ref={thumbInputRef}
          type="file"
          className="sr-only"
          accept={MEDIA_IMAGE_ACCEPT_ATTR}
          disabled={disabled || isThumbUploading || !value}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file, "image", "poster");
          }}
        />
        {error ? <p className="admin-form-error">{error}</p> : null}
      </div>
    );
  }

  const singleInputRef = mediaKind === "video" ? videoInputRef : imageInputRef;
  const openFilePicker = () => {
    if (!disabled && !isUploading) {
      if (mediaKind === "video") videoInputRef.current?.click();
      else imageInputRef.current?.click();
    }
  };

  return (
    <div className="admin-website-media-uploader">
      {label ? <span className="admin-form-label">{label}</span> : null}
      <div
        className={cn(
          "admin-website-media-uploader__drop",
          disabled && "admin-website-media-uploader__drop--disabled"
        )}
      >
        {displayUrl ? (
          <div className="admin-website-media-uploader__preview">
            {mediaKind === "video" && value?.storageKey ? (
              <video src={displayUrl} controls className="admin-website-media-uploader__video" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={displayUrl} alt="" className="admin-website-media-uploader__image" />
            )}
            {value ? (
              <p className="admin-form-hint">
                {value.originalName} · {formatSize(value.fileSize)}
                {value.duration != null ? ` · ${Math.round(value.duration)}s` : ""}
              </p>
            ) : null}
          </div>
        ) : (
          <div className="admin-website-media-uploader__empty">
            <HiOutlinePhoto className="h-8 w-8" aria-hidden />
            <p className="admin-form-hint">No file selected</p>
          </div>
        )}
        <div className="admin-website-media-uploader__actions">
          <button
            type="button"
            className="admin-website-media-uploader__btn"
            disabled={disabled || isUploading}
            onClick={openFilePicker}
          >
            {isUploading ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <HiOutlineArrowUpTray className="h-4 w-4" aria-hidden />
            )}
            {value ? "Replace" : "Upload"}
          </button>
          {value ? (
            <button
              type="button"
              className="admin-website-media-uploader__btn admin-website-media-uploader__btn--ghost"
              disabled={disabled || isUploading}
              onClick={() => onMediaChange(null, { storageUrl: null, thumbnailUrl: null })}
            >
              <HiOutlineXMark className="h-4 w-4" aria-hidden />
              Remove
            </button>
          ) : null}
        </div>
        <input
          ref={singleInputRef}
          type="file"
          className="sr-only"
          accept={mediaKind === "video" ? VIDEO_ACCEPT : MEDIA_IMAGE_ACCEPT_ATTR}
          disabled={disabled || isUploading}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file, mediaKind === "video" ? "video" : "image", "media");
          }}
        />
        <input
          ref={thumbInputRef}
          type="file"
          className="sr-only"
          accept={MEDIA_IMAGE_ACCEPT_ATTR}
          disabled={disabled || isThumbUploading || !value}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) void handleFile(file, "image", "poster");
          }}
        />
      </div>

      {showPoster ? (
        <div className="admin-website-media-uploader__thumb">
          <span className="admin-form-label">Poster / thumbnail</span>
          {thumbUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={thumbUrl} alt="" className="admin-website-media-uploader__thumb-image" />
          ) : (
            <p className="admin-form-hint">Required for video slides.</p>
          )}
          <button
            type="button"
            className="admin-website-media-uploader__btn"
            disabled={disabled || isThumbUploading || !value}
            onClick={() => thumbInputRef.current?.click()}
          >
            {isThumbUploading ? (
              <Spinner className="h-4 w-4" />
            ) : (
              <HiOutlinePhoto className="h-4 w-4" aria-hidden />
            )}
            {thumbnailValue ? "Replace thumbnail" : "Upload thumbnail"}
          </button>
        </div>
      ) : null}
      {error ? <p className="admin-form-error">{error}</p> : null}
    </div>
  );
}