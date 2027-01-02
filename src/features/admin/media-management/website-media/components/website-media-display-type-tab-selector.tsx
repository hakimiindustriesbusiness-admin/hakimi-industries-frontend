"use client";

import { HiOutlinePhoto, HiOutlinePlayCircle, HiOutlineSquares2X2 } from "react-icons/hi2";
import { AdminSegmentedPillTabs } from "@/components/shared/admin-segmented-pill-tabs";
import {
  WEBSITE_MEDIA_DISPLAY_TYPE_LABELS,
  type WebsiteMediaDisplayType,
} from "@/lib/constants/website-media.constants";

const DISPLAY_TYPE_OPTIONS = [
  {
    value: "single_image" as const,
    label: WEBSITE_MEDIA_DISPLAY_TYPE_LABELS.single_image,
    icon: HiOutlinePhoto,
  },
  {
    value: "video" as const,
    label: WEBSITE_MEDIA_DISPLAY_TYPE_LABELS.video,
    icon: HiOutlinePlayCircle,
  },
  {
    value: "carousel" as const,
    label: WEBSITE_MEDIA_DISPLAY_TYPE_LABELS.carousel,
    icon: HiOutlineSquares2X2,
  },
] as const;

interface WebsiteMediaDisplayTypeTabSelectorProps {
  value: WebsiteMediaDisplayType;
  onChange: (value: WebsiteMediaDisplayType) => void;
  disabled?: boolean;
}

export function WebsiteMediaDisplayTypeTabSelector({
  value,
  onChange,
  disabled,
}: WebsiteMediaDisplayTypeTabSelectorProps) {
  return (
    <AdminSegmentedPillTabs
      className="admin-segmented-pill-tabs--website-media"
      ariaLabel="Display type"
      value={value}
      options={DISPLAY_TYPE_OPTIONS}
      onChange={onChange}
      disabled={disabled}
    />
  );
}