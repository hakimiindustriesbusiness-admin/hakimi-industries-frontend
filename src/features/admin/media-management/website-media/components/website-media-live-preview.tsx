"use client";

import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import {
  normalizeWebsiteMediaPreviewPanel,
  resolveWebsiteMediaPreviewColor,
} from "@/features/admin/media-management/website-media/utils/website-media.preview-panel";
import type { WebsiteMediaDisplayType } from "@/lib/constants/website-media.constants";
import { resolveMediaDisplayUrl } from "@/lib/utils/media-url";
import { cn } from "@/lib/utils/cn";

type SlidePreview = WebsiteMediaFormValues["desktop"]["slides"][number];

function flexAlign(axis: "start" | "center" | "end") {
  if (axis === "start") return "flex-start";
  if (axis === "end") return "flex-end";
  return "center";
}

function SlidePreviewCard({
  slide,
  displayType,
  active,
  typographyBreakpoint = "desktop",
}: {
  slide: SlidePreview;
  displayType: WebsiteMediaDisplayType;
  active?: boolean;
  typographyBreakpoint?: "desktop" | "mobile" | "tablet";
}) {
  const mediaUrl =
    slide.previewStorageUrl ||
    (slide.media?.storageKey
      ? resolveMediaDisplayUrl({ key: slide.media.storageKey, url: slide.previewStorageUrl ?? undefined })
      : null);
  const poster =
    slide.previewThumbnailUrl ||
    (slide.media?.thumbnailKey
      ? resolveMediaDisplayUrl({
          key: slide.media.thumbnailKey,
          url: slide.previewThumbnailUrl ?? undefined,
        })
      : null);

  const content = slide.content ?? { title: null, subTitle: null };
  const layout = slide.contentLayout!;
  const titleColor = resolveWebsiteMediaPreviewColor(layout.titleStyle.color);
  const subTitleColor = resolveWebsiteMediaPreviewColor(layout.subTitleStyle.color);
  const visibleButtons = (slide.buttons ?? []).filter((b) => b.isVisible !== false);
  const buttonJustify = flexAlign(layout.buttonLayout.alignment);

  return (
    <div
      className={cn(
        "admin-website-media-preview__slide",
        active && "admin-website-media-preview__slide--active",
        !slide.isVisible && "admin-website-media-preview__slide--hidden"
      )}
    >
      <div className="admin-website-media-preview__media">
        {mediaUrl ? (
          slide.media?.mediaType === "video" ? (
            <video
              src={mediaUrl}
              poster={poster ?? undefined}
              className="admin-website-media-preview__video"
              muted
              playsInline
            />
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={mediaUrl} alt="" className="admin-website-media-preview__image" />
          )
        ) : (
          <div className="admin-website-media-preview__placeholder">Upload media to preview</div>
        )}
        <div
          className="admin-website-media-preview__overlay"
          style={{
            justifyContent: flexAlign(layout.position.horizontal),
            alignItems: flexAlign(layout.position.vertical),
            textAlign: layout.textAlignment,
          }}
        >
          <div className="admin-website-media-preview__copy">
            {content.title ? (
              <h3
                className="admin-website-media-preview__title"
                style={{
                  color: titleColor,
                  fontWeight: layout.titleStyle.fontWeight,
                  fontSize: `${layout.titleStyle.fontSize[typographyBreakpoint]}px`,
                }}
              >
                {content.title}
              </h3>
            ) : null}
            {content.subTitle ? (
              <p
                className="admin-website-media-preview__subtitle"
                style={{
                  color: subTitleColor,
                  fontWeight: layout.subTitleStyle.fontWeight,
                  fontSize: `${layout.subTitleStyle.fontSize[typographyBreakpoint]}px`,
                }}
              >
                {content.subTitle}
              </p>
            ) : null}
            {visibleButtons.length > 0 ? (
              <div
                className={cn(
                  "admin-website-media-preview__buttons",
                  layout.buttonLayout.direction === "vertical" &&
                    "admin-website-media-preview__buttons--vertical"
                )}
                style={{ gap: `${layout.buttonLayout.gap}px`, justifyContent: buttonJustify }}
              >
                {visibleButtons.map((button, index) => (
                  <span
                    key={button._id ?? index}
                    className="admin-website-media-preview__button"
                    style={{
                      color: resolveWebsiteMediaPreviewColor(button.style?.textColor, "#ffffff"),
                      backgroundColor: resolveWebsiteMediaPreviewColor(
                        button.style?.backgroundColor,
                        "#1e3a5f"
                      ),
                      fontWeight: button.style?.fontWeight,
                      fontSize: button.style ? `${button.style.fontSize}px` : undefined,
                      borderRadius: button.style ? `${button.style.borderRadius}px` : undefined,
                    }}
                  >
                    {button.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
      {displayType === "carousel" ? (
        <span className="admin-website-media-preview__badge">Slide {slide.sortOrder ?? 1}</span>
      ) : null}
    </div>
  );
}

interface WebsiteMediaLivePreviewProps {
  panel: WebsiteMediaFormValues["desktop"];
  previewSlideIndex?: number;
  frame?: "desktop" | "mobile";
}

export function WebsiteMediaLivePreview({
  panel,
  previewSlideIndex = 0,
  frame = "desktop",
}: WebsiteMediaLivePreviewProps) {
  const normalizedPanel = normalizeWebsiteMediaPreviewPanel(panel);
  const slide =
    normalizedPanel.slides[
      Math.min(
        Math.max(previewSlideIndex, 0),
        Math.max(normalizedPanel.slides.length - 1, 0)
      )
    ];

  const typographyBreakpoint: "desktop" | "tablet" | "mobile" =
    frame === "mobile" ? "mobile" : "desktop";

  return (
    <section
      className={cn(
        "admin-website-media-preview",
        "admin-website-media-preview--modal",
        frame === "mobile" && "admin-website-media-preview--frame-mobile"
      )}
      aria-label="Page media preview"
    >
      {slide ? (
        <SlidePreviewCard
          slide={slide}
          displayType={normalizedPanel.displayType}
          active
          typographyBreakpoint={typographyBreakpoint}
        />
      ) : (
        <div className="admin-website-media-preview__placeholder">Add a slide to preview</div>
      )}
    </section>
  );
}