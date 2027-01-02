import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { className?: string };

export function WebsiteMediaUnifiedDevicesIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <g>
        <rect x="3" y="8" width="28" height="19" rx="2.75" stroke="currentColor" strokeWidth="1.6" />
        <rect x="5.5" y="10.5" width="23" height="13.5" rx="1.25" stroke="currentColor" strokeWidth="0.85" />
        <rect
          x="5.5"
          y="10.5"
          width="23"
          height="13.5"
          rx="1.25"
          fill="currentColor"
          fillOpacity="0.14"
        />
        <path d="M11 30.5h12" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
        <path d="M14.5 30.5v2M19.5 30.5v2" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
      </g>
      <g>
        <rect x="34" y="11" width="11" height="20" rx="2.25" stroke="currentColor" strokeWidth="1.6" />
        <rect x="36" y="14" width="7" height="12.5" rx="1" fill="currentColor" fillOpacity="0.14" />
        <rect x="36" y="14" width="7" height="12.5" rx="1" stroke="currentColor" strokeWidth="0.75" />
        <circle cx="39.5" cy="28.25" r="0.85" fill="currentColor" />
      </g>
      <path
        d="M29.5 18c1.8-1.35 3.6-1.35 5.5 0"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M29.5 20.5c1.8 1.35 3.6 1.35 5.5 0"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
      />
      <path
        d="M31.5 17v6M33 19.25h-3"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.85"
      />
    </svg>
  );
}

export function WebsiteMediaSeparateDevicesIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <g>
        <rect x="2" y="10" width="17" height="12.5" rx="2" stroke="currentColor" strokeWidth="1.6" />
        <rect x="4" y="12.25" width="13" height="8" rx="1" fill="currentColor" fillOpacity="0.14" />
        <path d="M6.5 15.5h8M6.5 17.75h5.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        <path d="M7.5 25.5h7" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </g>
      <path
        d="M23.5 9.5v22"
        stroke="currentColor"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeDasharray="2.25 2.75"
        opacity="0.55"
      />
      <g>
        <rect x="29" y="7" width="17" height="24" rx="2.75" stroke="currentColor" strokeWidth="1.6" />
        <rect x="31.5" y="10" width="12" height="16.5" rx="1.25" fill="currentColor" fillOpacity="0.14" />
        <path d="M34.5 13.5h6M34.5 16h6M34.5 18.5h4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <circle cx="37.5" cy="28.5" r="0.9" fill="currentColor" />
      </g>
    </svg>
  );
}

export function WebsiteMediaSingleImageIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <rect x="6" y="7" width="36" height="26" rx="3.25" stroke="currentColor" strokeWidth="1.65" />
      <rect x="8.5" y="9.5" width="31" height="20" rx="2" fill="currentColor" fillOpacity="0.12" />
      <path
        d="M8.5 24.5 18 17l5.5 4.5L27 16l12.5 13.5"
        stroke="currentColor"
        strokeWidth="1.45"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx="16.5" cy="15" r="2.35" stroke="currentColor" strokeWidth="1.35" />
      <circle cx="16.5" cy="15" r="1.1" fill="currentColor" fillOpacity="0.35" />
    </svg>
  );
}

export function WebsiteMediaVideoIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <rect x="6" y="8" width="36" height="23" rx="3.25" stroke="currentColor" strokeWidth="1.65" />
      <rect x="8.5" y="10.5" width="31" height="17.5" rx="2" fill="currentColor" fillOpacity="0.12" />
      <circle cx="24" cy="19.25" r="5.25" stroke="currentColor" strokeWidth="1.45" />
      <path
        d="M22.1 16.6v5.3l4.6-2.65-4.6-2.65Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="0.5"
        strokeLinejoin="round"
      />
      <path d="M12 34h24" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" />
    </svg>
  );
}

export function WebsiteMediaCarouselIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 48 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <rect
        x="9"
        y="12"
        width="24"
        height="17"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.35"
        opacity="0.4"
      />
      <rect
        x="12"
        y="9.5"
        width="24"
        height="17"
        rx="2.5"
        stroke="currentColor"
        strokeWidth="1.45"
        opacity="0.65"
      />
      <rect x="15" y="7" width="24" height="17" rx="2.5" stroke="currentColor" strokeWidth="1.65" />
      <rect x="17.5" y="9.5" width="19" height="11.5" rx="1.25" fill="currentColor" fillOpacity="0.12" />
      <path d="M17.5 18.5h19" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.5" />
      <circle cx="20" cy="30.5" r="1.45" fill="currentColor" />
      <circle cx="26" cy="30.5" r="1.45" fill="currentColor" opacity="0.45" />
      <circle cx="32" cy="30.5" r="1.45" fill="currentColor" opacity="0.22" />
    </svg>
  );
}

/** Trash bin for compact primary delete controls (slide button cards). */
export function WebsiteMediaDeleteIcon({ className, ...props }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      {...props}
    >
      <path
        d="M5 8h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9.25 8V6.6a1.4 1.4 0 0 1 1.4-1.35h2.7a1.4 1.4 0 0 1 1.4 1.35V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M7.25 8.25 8.1 19.1c.12 1.05.95 1.85 2 1.85h3.8c1.05 0 1.88-.8 2-1.85l.85-10.85"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 8.25h8l-.45 1.15a1 1 0 0 1-.95.7H9.4a1 1 0 0 1-.95-.7L8 8.25Z"
        fill="currentColor"
        fillOpacity="0.22"
      />
      <path
        d="M10.25 11.75v5.5M13.75 11.75v5.5"
        stroke="currentColor"
        strokeWidth="1.85"
        strokeLinecap="round"
      />
    </svg>
  );
}