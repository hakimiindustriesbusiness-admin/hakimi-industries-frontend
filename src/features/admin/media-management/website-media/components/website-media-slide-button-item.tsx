"use client";

import { AdminColorInput } from "@/components/shared/admin-color-input";
import { WebsiteMediaDeleteIcon } from "@/features/admin/media-management/website-media/components/website-media-choice-icons";
import { AdminRecordFormGrid } from "@/components/shared/admin-record-page";
import { FormField } from "@/components/ui/form-field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import type { WebsiteMediaFormValues } from "@/features/admin/media-management/website-media/schemas/website-media.schema";
import {
  WEBSITE_MEDIA_REDIRECT_TYPE_LABELS,
  WEBSITE_MEDIA_REDIRECT_TYPES,
} from "@/lib/constants/website-media.constants";

type SlideButtonValues = WebsiteMediaFormValues["desktop"]["slides"][number]["buttons"][number];

interface WebsiteMediaSlideButtonItemProps {
  button: SlideButtonValues;
  disabled?: boolean;
  onChange: (button: SlideButtonValues) => void;
  onRemove: () => void;
}

export function WebsiteMediaSlideButtonItem({
  button,
  disabled,
  onChange,
  onRemove,
}: WebsiteMediaSlideButtonItemProps) {
  const displayName = button.label.trim() || "New button";

  return (
    <li className="admin-website-media-button-card">
      <div className="admin-website-media-button-card__head">
        <span className="admin-website-media-button-card__name">{displayName}</span>
        {!disabled ? (
          <button
            type="button"
            className="admin-website-media-button-card__remove"
            aria-label={`Remove ${displayName}`}
            onClick={onRemove}
          >
            <WebsiteMediaDeleteIcon className="admin-website-media-button-card__remove-icon" />
          </button>
        ) : null}
      </div>

      <div className="admin-website-media-button-card__body">
        <div className="admin-website-media-button-card__group">
          <p className="admin-website-media-button-card__group-label">Link</p>
          <AdminRecordFormGrid className="admin-website-media-slide-form-grid admin-website-media-button-card__link-grid">
            <FormField label="Label">
              <Input
                value={button.label}
                disabled={disabled}
                placeholder="e.g. Learn more"
                onChange={(event) => onChange({ ...button, label: event.target.value })}
              />
            </FormField>
            <FormField label="Redirect type">
              <Select
                value={button.redirectType}
                disabled={disabled}
                onChange={(event) =>
                  onChange({
                    ...button,
                    redirectType: event.target.value as (typeof WEBSITE_MEDIA_REDIRECT_TYPES)[number],
                  })
                }
              >
                {WEBSITE_MEDIA_REDIRECT_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {WEBSITE_MEDIA_REDIRECT_TYPE_LABELS[type]}
                  </option>
                ))}
              </Select>
            </FormField>
            <FormField label="Redirect target">
              <Input
                value={button.redirectUrl}
                disabled={disabled}
                placeholder="/ or https://"
                onChange={(event) => onChange({ ...button, redirectUrl: event.target.value })}
              />
            </FormField>
          </AdminRecordFormGrid>
        </div>

        <div className="admin-website-media-button-card__group">
          <p className="admin-website-media-button-card__group-label">Colours</p>
          <AdminRecordFormGrid className="admin-website-media-slide-form-grid admin-website-media-button-card__colour-grid">
            <FormField label="Background">
              <AdminColorInput
                disabled={disabled}
                value={button.style.backgroundColor}
                aria-label="Button background"
                onChange={(backgroundColor) =>
                  onChange({ ...button, style: { ...button.style, backgroundColor } })
                }
              />
            </FormField>
            <FormField label="Text colour">
              <AdminColorInput
                disabled={disabled}
                value={button.style.textColor}
                aria-label="Button text colour"
                onChange={(textColor) =>
                  onChange({ ...button, style: { ...button.style, textColor } })
                }
              />
            </FormField>
          </AdminRecordFormGrid>
        </div>
      </div>
    </li>
  );
}