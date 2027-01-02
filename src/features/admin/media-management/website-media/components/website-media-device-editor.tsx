"use client";

import { HiOutlinePlus } from "react-icons/hi2";
import { useFormContext, useWatch } from "react-hook-form";
import { WebsiteMediaDeviceTabSelector } from "@/features/admin/media-management/website-media/components/website-media-device-tab-selector";
import { WebsiteMediaDisplayTypeTabSelector } from "@/features/admin/media-management/website-media/components/website-media-display-type-tab-selector";
import { WebsiteMediaSegmentedField } from "@/features/admin/media-management/website-media/components/website-media-segmented-field";
import { WebsiteMediaSlideContentCard } from "@/features/admin/media-management/website-media/components/website-media-slide-content-card";
import { Button } from "@/components/ui/button";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import {
  createEmptySlide,
  resizeSlidesForDisplayType,
} from "@/features/admin/media-management/website-media/utils/website-media.defaults";
import {
  ensureFormSlide,
  resolveDevicePanelFormValues,
  type WebsiteMediaFormSlide,
  type WebsiteMediaPanelPath,
} from "@/features/admin/media-management/website-media/utils/website-media.slide-form";
import type { WebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";

type DevicePanelValues = WebsiteMediaFormValues["desktop"];

interface WebsiteMediaDeviceEditorProps {
  panelPath: WebsiteMediaPanelPath;
  disabled?: boolean;
  /** Show full-width Desktop / Mobile switch below display type. */
  separateScreens?: boolean;
  screenTab?: "desktop" | "mobile";
  onScreenTabChange?: (tab: "desktop" | "mobile") => void;
}

export function WebsiteMediaDeviceEditor({
  panelPath,
  disabled,
  separateScreens,
  screenTab = "desktop",
  onScreenTabChange,
}: WebsiteMediaDeviceEditorProps) {
  const { control, getValues, setValue } = useFormContext<WebsiteMediaFormValues>();
  const panel = useWatch({ control, name: panelPath }) as DevicePanelValues | undefined;

  const commitPanel = (next: DevicePanelValues) => {
    setValue(panelPath, next, { shouldDirty: true, shouldValidate: true });
  };

  const readPanel = (): DevicePanelValues =>
    resolveDevicePanelFormValues(panel, getValues(panelPath));

  const activePanel = readPanel();

  const setDisplayType = (displayType: WebsiteMediaDisplayType) => {
    const current = readPanel();
    const baseSlides =
      current.slides.length > 0
        ? current.slides
        : [ensureFormSlide({ media: null, sortOrder: 1 })];

    const resized = resizeSlidesForDisplayType(
      baseSlides.map((slide, index) => {
        const normalized = ensureFormSlide(slide);
        const fallback = createEmptySlide({
          mediaType: displayType === "video" ? "video" : "image",
          sortOrder: index + 1,
        });
        return {
          _id: normalized._id ?? "",
          media: normalized.media ?? fallback.media,
          content: normalized.content,
          contentLayout: normalized.contentLayout,
          buttons: normalized.buttons.map((button, buttonIndex) => ({
            ...button,
            _id: button._id ?? "",
            sortOrder: button.sortOrder ?? buttonIndex + 1,
            openInNewTab: button.openInNewTab ?? false,
            isVisible: button.isVisible ?? true,
          })),
          isVisible: normalized.isVisible ?? true,
          sortOrder: normalized.sortOrder ?? index + 1,
        };
      }),
      displayType
    );

    commitPanel({
      displayType,
      slides: resized.map((slide, index) => {
        const previous = current.slides[index];
        const previousNorm = previous ? ensureFormSlide(previous) : null;
        const media = slide.media.storageKey
          ? slide.media
          : previousNorm?.media?.storageKey
            ? previousNorm.media
            : null;
        return ensureFormSlide({
          _id: slide._id || previousNorm?._id || undefined,
          media,
          previewStorageUrl: previousNorm?.previewStorageUrl ?? null,
          previewThumbnailUrl: previousNorm?.previewThumbnailUrl ?? null,
          content: previousNorm?.content ?? slide.content,
          contentLayout: previousNorm?.contentLayout ?? slide.contentLayout,
          buttons: previousNorm?.buttons ?? slide.buttons,
          isVisible: previousNorm?.isVisible ?? slide.isVisible,
          sortOrder: slide.sortOrder,
        });
      }),
    });
  };

  const updateSlide = (index: number, slide: WebsiteMediaFormSlide) => {
    const current = readPanel();
    const slides = [...current.slides];
    slides[index] = ensureFormSlide(slide);
    commitPanel({ ...current, slides });
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    const current = readPanel();
    const target = index + direction;
    if (target < 0 || target >= current.slides.length) return;
    const slides = [...current.slides];
    const [item] = slides.splice(index, 1);
    slides.splice(target, 0, item);
    commitPanel({
      ...current,
      slides: slides.map((slide, i) => ensureFormSlide({ ...slide, sortOrder: i + 1 })),
    });
  };

  const addSlide = () => {
    const current = readPanel();
    const slide = createEmptySlide({ sortOrder: current.slides.length + 1 });
    commitPanel({
      ...current,
      slides: [
        ...current.slides,
        ensureFormSlide({
          media: null,
          content: slide.content,
          contentLayout: slide.contentLayout,
          buttons: slide.buttons,
          isVisible: slide.isVisible,
          sortOrder: slide.sortOrder,
        }),
      ],
    });
  };

  return (
    <div className="admin-website-media-device-editor">
      <WebsiteMediaSegmentedField label="Display type" variant="compact">
        <WebsiteMediaDisplayTypeTabSelector
          value={activePanel.displayType}
          onChange={setDisplayType}
          disabled={disabled}
        />
      </WebsiteMediaSegmentedField>

      {separateScreens && onScreenTabChange ? (
        <WebsiteMediaSegmentedField label="Screen" variant="screen">
          <WebsiteMediaDeviceTabSelector
            fill
            value={screenTab}
            onChange={onScreenTabChange}
            disabled={disabled}
          />
        </WebsiteMediaSegmentedField>
      ) : null}

      <div className="admin-website-media-device-editor__slides">
        <div className="admin-website-media-device-editor__slides-head">
          <div className="admin-website-media-device-editor__slides-head-text">
            <span className="admin-website-media-layout-field-label">
              {activePanel.displayType === "carousel" ? "Slides" : "Content"}
            </span>
          </div>
          {activePanel.displayType === "carousel" ? (
            <Button type="button" size="sm" variant="primary" disabled={disabled} onClick={addSlide}>
              <HiOutlinePlus className="h-4 w-4" aria-hidden />
              Add slide
            </Button>
          ) : null}
        </div>

        <ul className="admin-website-media-slides-list">
          {activePanel.slides.map((slide, index) => (
            <WebsiteMediaSlideContentCard
              key={`${slide._id ?? "slide"}-${index}`}
              panelPath={panelPath}
              slideIndex={index}
              slide={ensureFormSlide(slide)}
              index={index}
              slideCount={activePanel.slides.length}
              displayType={activePanel.displayType}
              disabled={disabled}
              onChange={(next) => updateSlide(index, next)}
              onMoveUp={() => moveSlide(index, -1)}
              onMoveDown={() => moveSlide(index, 1)}
            />
          ))}
        </ul>
      </div>
    </div>
  );
}