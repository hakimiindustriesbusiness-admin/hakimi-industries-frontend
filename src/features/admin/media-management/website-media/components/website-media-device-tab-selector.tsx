"use client";

import { HiOutlineComputerDesktop, HiOutlineDevicePhoneMobile } from "react-icons/hi2";
import { AdminSegmentedPillTabs } from "@/components/shared/admin-segmented-pill-tabs";

const DEVICE_TAB_OPTIONS = [
  {
    value: "desktop" as const,
    label: "Desktop",
    icon: HiOutlineComputerDesktop,
  },
  {
    value: "mobile" as const,
    label: "Mobile",
    icon: HiOutlineDevicePhoneMobile,
  },
] as const;

const DEVICE_TAB_PREVIEW_OPTIONS = [
  {
    value: "desktop" as const,
    label: "Desktop media",
    icon: HiOutlineComputerDesktop,
  },
  {
    value: "mobile" as const,
    label: "Mobile media",
    icon: HiOutlineDevicePhoneMobile,
  },
] as const;

interface WebsiteMediaDeviceTabSelectorProps {
  value: "desktop" | "mobile";
  onChange: (value: "desktop" | "mobile") => void;
  /** Longer labels for preview modal toolbar. */
  variant?: "default" | "preview";
  /** Full-width pill track in the content workspace. */
  fill?: boolean;
  disabled?: boolean;
}

export function WebsiteMediaDeviceTabSelector({
  value,
  onChange,
  variant = "default",
  fill,
  disabled,
}: WebsiteMediaDeviceTabSelectorProps) {
  const options = variant === "preview" ? DEVICE_TAB_PREVIEW_OPTIONS : DEVICE_TAB_OPTIONS;

  return (
    <AdminSegmentedPillTabs
      className="admin-segmented-pill-tabs--website-media"
      ariaLabel="Screen"
      fill={fill}
      value={value}
      options={options}
      onChange={onChange}
      disabled={disabled}
    />
  );
}