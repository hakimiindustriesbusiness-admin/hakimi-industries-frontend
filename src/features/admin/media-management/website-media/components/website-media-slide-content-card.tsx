"use client";

import { HiOutlineArrowDown, HiOutlineArrowUp } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { WebsiteMediaMediaUploader } from "@/features/admin/media-management/website-media/components/website-media-media-uploader";
import { WebsiteMediaSlideEditorFields } from "@/features/admin/media-management/website-media/components/website-media-slide-editor-fields";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import type { WebsiteMediaPanelPath } from "@/features/admin/media-management/website-media/utils/website-media.slide-form";
import type { WebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";

type SlideValues = WebsiteMediaFormValues["desktop"]["slides"][number];

function resolveSlideMediaKind(
  displayType: WebsiteMediaDisplayType,
  slide: SlideValues
): "image" | "video" {
  if (displayType === "video") return "video";
  if (slide.media?.mediaType === "video") return "video";
  return "image";
}

interface WebsiteMediaSlideContentCardProps {
  panelPath: WebsiteMediaPanelPath;
  slideIndex: number;
  slide: SlideValues;
  index: number;
  slideCount: number;
  displayType: WebsiteMediaDisplayType;
  disabled?: boolean;
  onChange: (slide: SlideValues) => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
}

export function WebsiteMediaSlideContentCard({
  panelPath,
  slideIndex,
  slide,
  index,
  slideCount,
  displayType,
  disabled,
  onChange,
  onMoveUp,
  onMoveDown,
}: WebsiteMediaSlideContentCardProps) {
  const isCarousel = displayType === "carousel";
  const mediaKind = resolveSlideMediaKind(displayType, slide);
  const allowImageAndVideo = isCarousel;
  return (
    <li className="admin-website-media-slide-card">
      <div className="admin-website-media-slide-card__head">
        <span className="admin-website-media-slide-card__title">
          {isCarousel ? `Slide ${index + 1}` : "Hero content"}
        </span>
        <div className="admin-website-media-slide-card__head-actions">
          {isCarousel ? (
            <>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || index === 0}
                onClick={onMoveUp}
                aria-label="Move slide up"
              >
                <HiOutlineArrowUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || index === slideCount - 1}
                onClick={onMoveDown}
                aria-label="Move slide down"
              >
                <HiOutlineArrowDown className="h-4 w-4" />
              </Button>
            </>
          ) : null}
          <label className="admin-website-media-slide-card__visible">
            <Switch
              checked={slide.isVisible ?? true}
              disabled={disabled}
              onCheckedChange={(checked) => onChange({ ...slide, isVisible: checked })}
            />
            Visible
          </label>
        </div>
      </div>

      <div className="admin-website-media-slide-card__body">
        <WebsiteMediaMediaUploader
          variant="compact"
          label="Media"
          mediaKind={mediaKind}
          allowImageAndVideo={allowImageAndVideo}
          value={slide.media}
          previewUrl={slide.previewStorageUrl}
          thumbnailPreviewUrl={slide.previewThumbnailUrl}
          thumbnailValue={slide.media?.thumbnailKey}
          disabled={disabled}
          onMediaChange={(media, previews) =>
            onChange({
              ...slide,
              media,
              previewStorageUrl: previews?.storageUrl ?? slide.previewStorageUrl ?? null,
              previewThumbnailUrl: previews?.thumbnailUrl ?? slide.previewThumbnailUrl ?? null,
            })
          }
        />
      </div>

      <WebsiteMediaSlideEditorFields
        panelPath={panelPath}
        slideIndex={slideIndex}
        slide={slide}
        disabled={disabled}
        onChange={onChange}
      />
    </li>
  );
}