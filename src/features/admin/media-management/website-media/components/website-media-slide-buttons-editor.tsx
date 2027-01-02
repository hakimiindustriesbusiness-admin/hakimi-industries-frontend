"use client";

import { HiOutlinePlus } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import { WebsiteMediaSlideButtonItem } from "@/features/admin/media-management/website-media/components/website-media-slide-button-item";
import { WebsiteMediaSlideSectionHeading } from "@/features/admin/media-management/website-media/components/website-media-slide-section-heading";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import { createEmptyButton } from "@/features/admin/media-management/website-media/utils/website-media.defaults";

type SlideValues = WebsiteMediaFormValues["desktop"]["slides"][number];

interface WebsiteMediaSlideButtonsEditorProps {
  slide: SlideValues;
  disabled?: boolean;
  onChange: (slide: SlideValues) => void;
}

export function WebsiteMediaSlideButtonsEditor({
  slide,
  disabled,
  onChange,
}: WebsiteMediaSlideButtonsEditorProps) {
  const addButton = () => {
    onChange({
      ...slide,
      buttons: [...slide.buttons, createEmptyButton(slide.buttons.length + 1)],
    });
  };

  return (
    <div className="admin-website-media-slide-block admin-website-media-buttons-editor">
      <WebsiteMediaSlideSectionHeading
        title="Buttons"
        actions={
          !disabled ? (
            <Button type="button" variant="primary" size="sm" onClick={addButton}>
              <HiOutlinePlus className="h-4 w-4" aria-hidden />
              Add button
            </Button>
          ) : null
        }
      />

      {slide.buttons.length > 0 ? (
        <ul className="admin-website-media-buttons-list">
          {slide.buttons.map((button, index) => (
            <WebsiteMediaSlideButtonItem
              key={button._id ?? `button-${index}`}
              button={button}
              disabled={disabled}
              onChange={(next) => {
                const buttons = [...slide.buttons];
                buttons[index] = next;
                onChange({ ...slide, buttons });
              }}
              onRemove={() =>
                onChange({
                  ...slide,
                  buttons: slide.buttons.filter((_, i) => i !== index),
                })
              }
            />
          ))}
        </ul>
      ) : null}
    </div>
  );
}