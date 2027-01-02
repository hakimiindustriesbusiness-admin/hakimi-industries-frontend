"use client";

import { Controller, useFormContext, type Path } from "react-hook-form";
import { AdminColorInput } from "@/components/shared/admin-color-input";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { WebsiteMediaSlideButtonsEditor } from "@/features/admin/media-management/website-media/components/website-media-slide-buttons-editor";
import { WebsiteMediaSlideSectionHeading } from "@/features/admin/media-management/website-media/components/website-media-slide-section-heading";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import type { WebsiteMediaPanelPath } from "@/features/admin/media-management/website-media/utils/website-media.slide-form";
import {
  WEBSITE_MEDIA_BUTTON_ALIGNMENT,
  WEBSITE_MEDIA_BUTTON_DIRECTION,
  WEBSITE_MEDIA_LAYOUT_HORIZONTAL,
  WEBSITE_MEDIA_TEXT_ALIGNMENT,
} from "@/lib/constants/website-media.constants";

type SlideValues = WebsiteMediaFormValues["desktop"]["slides"][number];
type ResponsiveBreakpoint = "desktop" | "tablet" | "mobile";

interface WebsiteMediaSlideEditorFieldsProps {
  panelPath: WebsiteMediaPanelPath;
  slideIndex: number;
  slide: SlideValues;
  disabled?: boolean;
  onChange: (slide: SlideValues) => void;
}

export function WebsiteMediaSlideEditorFields({
  panelPath,
  slideIndex,
  slide,
  disabled,
  onChange,
}: WebsiteMediaSlideEditorFieldsProps) {
  const { control } = useFormContext<WebsiteMediaFormValues>();
  const layout = slide.contentLayout;
  const titlePath =
    `${panelPath}.slides.${slideIndex}.content.title` as Path<WebsiteMediaFormValues>;
  const subTitlePath =
    `${panelPath}.slides.${slideIndex}.content.subTitle` as Path<WebsiteMediaFormValues>;

  const patchTitleFontSize = (breakpoint: ResponsiveBreakpoint, value: number) =>
    onChange({
      ...slide,
      contentLayout: {
        ...layout,
        titleStyle: {
          ...layout.titleStyle,
          fontSize: { ...layout.titleStyle.fontSize, [breakpoint]: value },
        },
      },
    });

  const patchSubTitleFontSize = (breakpoint: ResponsiveBreakpoint, value: number) =>
    onChange({
      ...slide,
      contentLayout: {
        ...layout,
        subTitleStyle: {
          ...layout.subTitleStyle,
          fontSize: { ...layout.subTitleStyle.fontSize, [breakpoint]: value },
        },
      },
    });

  return (
    <div className="admin-website-media-slide-editor-fields">
      <div className="admin-website-media-slide-block">
        <WebsiteMediaSlideSectionHeading title="Headline & typography" />
        <AdminRecordFormGrid className="admin-website-media-slide-form-grid">
          <FormField label="Title" className="admin-record-form-span-full">
            <Controller
              control={control}
              name={titlePath}
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Input
                  ref={ref}
                  name={name}
                  onBlur={onBlur}
                  value={typeof value === "string" ? value : ""}
                  disabled={disabled}
                  placeholder="Headline on the banner"
                  onChange={(event) => onChange(event.target.value || null)}
                />
              )}
            />
          </FormField>
          <FormField label="Subtitle" className="admin-record-form-span-full">
            <Controller
              control={control}
              name={subTitlePath}
              render={({ field: { value, onChange, onBlur, ref, name } }) => (
                <Textarea
                  ref={ref}
                  name={name}
                  onBlur={onBlur}
                  rows={2}
                  value={typeof value === "string" ? value : ""}
                  disabled={disabled}
                  placeholder="Supporting line (optional)"
                  onChange={(event) => onChange(event.target.value || null)}
                />
              )}
            />
          </FormField>
          <FormField label="Title colour">
            <AdminColorInput
              allowInherit
              disabled={disabled}
              value={layout.titleStyle.color}
              aria-label="Title colour"
              onChange={(color) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    titleStyle: { ...layout.titleStyle, color },
                  },
                })
              }
            />
          </FormField>
          <FormField label="Subtitle colour">
            <AdminColorInput
              allowInherit
              disabled={disabled}
              value={layout.subTitleStyle.color}
              aria-label="Subtitle colour"
              onChange={(color) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    subTitleStyle: { ...layout.subTitleStyle, color },
                  },
                })
              }
            />
          </FormField>
          <FormField label="Title weight">
            <Input
              type="number"
              min={100}
              max={900}
              step={100}
              value={layout.titleStyle.fontWeight}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    titleStyle: {
                      ...layout.titleStyle,
                      fontWeight: Number(event.target.value),
                    },
                  },
                })
              }
            />
          </FormField>
          <FormField label="Subtitle weight">
            <Input
              type="number"
              min={100}
              max={900}
              step={100}
              value={layout.subTitleStyle.fontWeight}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    subTitleStyle: {
                      ...layout.subTitleStyle,
                      fontWeight: Number(event.target.value),
                    },
                  },
                })
              }
            />
          </FormField>
          <FormField label="Title size — desktop (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.titleStyle.fontSize.desktop}
              disabled={disabled}
              onChange={(event) => patchTitleFontSize("desktop", Number(event.target.value))}
            />
          </FormField>
          <FormField label="Title size — tablet (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.titleStyle.fontSize.tablet}
              disabled={disabled}
              onChange={(event) => patchTitleFontSize("tablet", Number(event.target.value))}
            />
          </FormField>
          <FormField label="Title size — mobile (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.titleStyle.fontSize.mobile}
              disabled={disabled}
              onChange={(event) => patchTitleFontSize("mobile", Number(event.target.value))}
            />
          </FormField>
          <FormField label="Subtitle size — desktop (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.subTitleStyle.fontSize.desktop}
              disabled={disabled}
              onChange={(event) => patchSubTitleFontSize("desktop", Number(event.target.value))}
            />
          </FormField>
          <FormField label="Subtitle size — tablet (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.subTitleStyle.fontSize.tablet}
              disabled={disabled}
              onChange={(event) => patchSubTitleFontSize("tablet", Number(event.target.value))}
            />
          </FormField>
          <FormField label="Subtitle size — mobile (px)">
            <Input
              type="number"
              min={8}
              max={200}
              value={layout.subTitleStyle.fontSize.mobile}
              disabled={disabled}
              onChange={(event) => patchSubTitleFontSize("mobile", Number(event.target.value))}
            />
          </FormField>
        </AdminRecordFormGrid>
      </div>

      <div className="admin-website-media-slide-block">
        <WebsiteMediaSlideSectionHeading title="Layout & styles" />
        <AdminRecordFormGrid className="admin-website-media-slide-form-grid">
          <FormField label="Horizontal position">
            <Select
              value={layout.position.horizontal}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    position: {
                      ...layout.position,
                      horizontal: event.target.value as (typeof WEBSITE_MEDIA_LAYOUT_HORIZONTAL)[number],
                    },
                  },
                })
              }
            >
              {WEBSITE_MEDIA_LAYOUT_HORIZONTAL.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Vertical position">
            <Select
              value={layout.position.vertical}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    position: {
                      ...layout.position,
                      vertical: event.target.value as (typeof WEBSITE_MEDIA_LAYOUT_HORIZONTAL)[number],
                    },
                  },
                })
              }
            >
              {WEBSITE_MEDIA_LAYOUT_HORIZONTAL.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Text alignment">
            <Select
              value={layout.textAlignment}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    textAlignment: event.target.value as (typeof WEBSITE_MEDIA_TEXT_ALIGNMENT)[number],
                  },
                })
              }
            >
              {WEBSITE_MEDIA_TEXT_ALIGNMENT.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Button alignment">
            <Select
              value={layout.buttonLayout.alignment}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    buttonLayout: {
                      ...layout.buttonLayout,
                      alignment: event.target.value as (typeof WEBSITE_MEDIA_BUTTON_ALIGNMENT)[number],
                    },
                  },
                })
              }
            >
              {WEBSITE_MEDIA_BUTTON_ALIGNMENT.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Button direction">
            <Select
              value={layout.buttonLayout.direction}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    buttonLayout: {
                      ...layout.buttonLayout,
                      direction: event.target.value as (typeof WEBSITE_MEDIA_BUTTON_DIRECTION)[number],
                    },
                  },
                })
              }
            >
              {WEBSITE_MEDIA_BUTTON_DIRECTION.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Button gap (px)">
            <Input
              type="number"
              min={0}
              max={200}
              value={layout.buttonLayout.gap}
              disabled={disabled}
              onChange={(event) =>
                onChange({
                  ...slide,
                  contentLayout: {
                    ...layout,
                    buttonLayout: {
                      ...layout.buttonLayout,
                      gap: Number(event.target.value),
                    },
                  },
                })
              }
            />
          </FormField>
        </AdminRecordFormGrid>
      </div>

      <WebsiteMediaSlideButtonsEditor slide={slide} disabled={disabled} onChange={onChange} />
    </div>
  );
}