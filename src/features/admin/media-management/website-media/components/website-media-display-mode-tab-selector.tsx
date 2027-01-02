"use client";

import { HiOutlineLink, HiOutlineRectangleGroup } from "react-icons/hi2";
import { AdminSegmentedPillTabs } from "@/components/shared/admin-segmented-pill-tabs";
import {
  WEBSITE_MEDIA_DISPLAY_MODE_LABELS,
  type WebsiteMediaDisplayMode,
} from "@/lib/constants/website-media.constants";

const DISPLAY_MODE_OPTIONS = [
  {
    value: "both" as const,
    label: WEBSITE_MEDIA_DISPLAY_MODE_LABELS.both,
    icon: HiOutlineLink,
  },
  {
    value: "separate" as const,
    label: WEBSITE_MEDIA_DISPLAY_MODE_LABELS.separate,
    icon: HiOutlineRectangleGroup,
  },
] as const;

interface WebsiteMediaDisplayModeTabSelectorProps {
  value: WebsiteMediaDisplayMode;
  onChange: (value: WebsiteMediaDisplayMode) => void;
  disabled?: boolean;
}

export function WebsiteMediaDisplayModeTabSelector({
  value,
  onChange,
  disabled,
}: WebsiteMediaDisplayModeTabSelectorProps) {
  return (
    <AdminSegmentedPillTabs
      className="admin-segmented-pill-tabs--website-media"
      ariaLabel="Desktop and mobile configuration"
      value={value}
      options={DISPLAY_MODE_OPTIONS}
      onChange={onChange}
      disabled={disabled}
    />
  );
}