"use client";

import { cn } from "@/lib/utils/cn";

const NAVY = "#011c38";
const GOLD = "#c9983c";
const GOLD_LIGHT = "#e8c878";

function GlyphDefs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor={GOLD_LIGHT} />
        <stop offset="45%" stopColor={GOLD} />
        <stop offset="100%" stopColor="#a67c2e" />
      </linearGradient>
      <linearGradient id={`${id}-paper`} x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#ffffff" />
        <stop offset="100%" stopColor="#f1f5f9" />
      </linearGradient>
      <filter id={`${id}-soft`} x="-20%" y="-20%" width="140%" height="140%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor={NAVY} floodOpacity="0.18" />
      </filter>
    </defs>
  );
}

type GlyphProps = {
  className?: string;
  winRate?: number;
};

export function QuotationTotalGlyph({ className }: GlyphProps) {
  const id = "qstat-total";
  return (
    <svg viewBox="0 0 64 64" className={cn("quotation-stat-glyph", className)} aria-hidden>
      <GlyphDefs id={id} />
      <g filter={`url(#${id}-soft)`}>
        <rect
          x="11"
          y="20"
          width="30"
          height="38"
          rx="4"
          fill={`url(#${id}-paper)`}
          stroke={NAVY}
          strokeWidth="1.25"
          opacity="0.55"
        />
        <rect
          x="19"
          y="12"
          width="30"
          height="38"
          rx="4"
          fill={`url(#${id}-paper)`}
          stroke={NAVY}
          strokeWidth="1.5"
        />
        <rect x="19" y="12" width="30" height="9" rx="4" fill={`url(#${id}-gold)`} />
        <path d="M26 31h16M26 37h13M26 43h10" stroke={NAVY} strokeWidth="1.75" strokeLinecap="round" opacity="0.55" />
        <text
          x="34"
          y="19"
          textAnchor="middle"
          fontSize="6"
          fontWeight="800"
          fill={NAVY}
          fontFamily="system-ui, sans-serif"
        >
          QT
        </text>
      </g>
    </svg>
  );
}

export function QuotationPipelineGlyph({ className }: GlyphProps) {
  const id = "qstat-pipeline";
  return (
    <svg viewBox="0 0 64 64" className={cn("quotation-stat-glyph", className)} aria-hidden>
      <GlyphDefs id={id} />
      <g filter={`url(#${id}-soft)`}>
        <circle cx="32" cy="32" r="23" fill="none" stroke="rgb(255 255 255 / 0.22)" strokeWidth="2.5" />
        <g>
          <circle
            cx="32"
            cy="32"
            r="23"
            fill="none"
            stroke={`url(#${id}-gold)`}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray="36 108"
          >
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 32 32"
              to="360 32 32"
              dur="2.8s"
              repeatCount="indefinite"
            />
          </circle>
        </g>
        <rect
          x="22"
          y="22"
          width="20"
          height="26"
          rx="3.5"
          fill={`url(#${id}-paper)`}
          stroke={NAVY}
          strokeWidth="1.35"
        />
        <path d="M27 31h10M27 36h8" stroke={NAVY} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
        <circle cx="38" cy="27" r="2" fill={GOLD}>
          <animate attributeName="opacity" values="1;0.45;1" dur="1.6s" repeatCount="indefinite" />
        </circle>
      </g>
    </svg>
  );
}

export function QuotationAcceptedGlyph({ className }: GlyphProps) {
  const id = "qstat-accepted";
  return (
    <svg viewBox="0 0 64 64" className={cn("quotation-stat-glyph", className)} aria-hidden>
      <GlyphDefs id={id} />
      <g filter={`url(#${id}-soft)`}>
        <circle cx="32" cy="32" r="22" fill={`url(#${id}-gold)`} stroke={NAVY} strokeWidth="1.5" />
        <circle cx="32" cy="32" r="17" fill="none" stroke="rgb(255 255 255 / 0.45)" strokeWidth="1.25" />
        <path
          d="M22 33.5 L29 40.5 L43 24.5"
          fill="none"
          stroke={NAVY}
          strokeWidth="3.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </svg>
  );
}

export function QuotationWinRateGlyph({ className, winRate = 0 }: GlyphProps) {
  const id = "qstat-win";
  const clamped = Math.min(100, Math.max(0, winRate));
  const chartBottom = 44;
  const chartTop = 24;
  const endY = chartBottom - ((chartBottom - chartTop) * clamped) / 100;
  const y1 = chartBottom - 4;
  const y2 = chartBottom - 10;
  const y3 = chartBottom - 16;

  return (
    <svg viewBox="0 0 64 64" className={cn("quotation-stat-glyph", className)} aria-hidden>
      <GlyphDefs id={id} />
      <g filter={`url(#${id}-soft)`}>
        <rect
          x="13"
          y="16"
          width="38"
          height="36"
          rx="5"
          fill="rgb(255 255 255 / 0.1)"
          stroke="rgb(255 255 255 / 0.22)"
          strokeWidth="1.1"
        />
        <path
          d="M17 40 H47"
          stroke="rgb(255 255 255 / 0.22)"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d={`M18 ${y1} L28 ${y2} L38 ${y3} L46 ${endY} L46 ${chartBottom} L18 ${chartBottom} Z`}
          fill={`url(#${id}-gold)`}
          opacity="0.32"
          className="quotation-stat-glyph__ring"
        />
        <path
          d={`M18 ${y1} L28 ${y2} L38 ${y3} L46 ${endY}`}
          fill="none"
          stroke={`url(#${id}-gold)`}
          strokeWidth="2.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="quotation-stat-glyph__ring"
        />
        <circle cx="46" cy={endY} r="2.75" fill={GOLD_LIGHT} stroke={NAVY} strokeWidth="1">
          <animate attributeName="r" values="2.4;3;2.4" dur="2s" repeatCount="indefinite" />
        </circle>
        <rect x="37" y="19.5" width="12" height="8" rx="4" fill={`url(#${id}-gold)`} />
        <text
          x="43"
          y="25"
          textAnchor="middle"
          fontSize="6"
          fontWeight="800"
          fill={NAVY}
          fontFamily="system-ui, sans-serif"
        >
          %
        </text>
      </g>
    </svg>
  );
}

export function QuotationStatGlyph({
  variant,
  className,
  winRate,
}: {
  variant: "total" | "pipeline" | "accepted" | "progress";
  className?: string;
  winRate?: number;
}) {
  switch (variant) {
    case "total":
      return <QuotationTotalGlyph className={className} />;
    case "pipeline":
      return <QuotationPipelineGlyph className={className} />;
    case "accepted":
      return <QuotationAcceptedGlyph className={className} />;
    case "progress":
      return <QuotationWinRateGlyph className={className} winRate={winRate} />;
    default:
      return null;
  }
}