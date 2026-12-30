"use client";

import type { ComponentType } from "react";
import type { IconBaseProps } from "react-icons/lib";
import {
  HiOutlineArchiveBox,
  HiOutlineArrowPath,
  HiOutlineChartBarSquare,
  HiOutlineClipboardDocumentList,
  HiOutlineClock,
  HiOutlineShoppingBag,
  HiOutlineSparkles,
  HiOutlineXCircle,
} from "react-icons/hi2";
import type { EnquiryStatistics } from "@/features/admin/sales/enquiries/types/enquiry.types";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface EnquiryStatisticsCardsProps {
  statistics?: EnquiryStatistics | null;
  isLoading?: boolean;
  className?: string;
}

type StatTone = "total" | "sky" | "gold" | "slate" | "amber" | "emerald" | "rose" | "gold-deep";

function formatConversionParts(rate: number): { amount: string; suffix: string } {
  if (!Number.isFinite(rate)) return { amount: "0", suffix: "%" };
  const display = rate > 0 && rate <= 1 ? rate * 100 : rate;
  return { amount: display.toFixed(1), suffix: "%" };
}

const CARD_DEFINITIONS: {
  key: keyof EnquiryStatistics;
  label: string;
  tone: StatTone;
  Icon: ComponentType<IconBaseProps>;
  isConversionRate?: boolean;
}[] = [
  {
    key: "totalEnquiries",
    label: "Total enquiries",
    tone: "total",
    Icon: HiOutlineClipboardDocumentList,
  },
  { key: "new", label: "New", tone: "sky", Icon: HiOutlineSparkles },
  { key: "inProgress", label: "In progress", tone: "gold", Icon: HiOutlineArrowPath },
  { key: "closed", label: "Closed", tone: "slate", Icon: HiOutlineArchiveBox },
  { key: "pendingPurchase", label: "Pending purchase", tone: "amber", Icon: HiOutlineClock },
  { key: "purchased", label: "Purchased", tone: "emerald", Icon: HiOutlineShoppingBag },
  { key: "notPurchased", label: "Not purchased", tone: "rose", Icon: HiOutlineXCircle },
  {
    key: "purchaseConversionRate",
    label: "Purchase conversion",
    tone: "gold-deep",
    Icon: HiOutlineChartBarSquare,
    isConversionRate: true,
  },
];

function StatValue({
  cardKey,
  isConversionRate,
  numeric,
}: {
  cardKey: keyof EnquiryStatistics;
  isConversionRate?: boolean;
  numeric: number;
}) {
  if (isConversionRate || cardKey === "purchaseConversionRate") {
    const { amount, suffix } = formatConversionParts(numeric);
    return (
      <p className="admin-enquiry-stat-card__value admin-enquiry-stat-card__value--conversion">
        <span className="admin-enquiry-stat-card__value-amount">{amount}</span>
        <span className="admin-enquiry-stat-card__value-suffix">{suffix}</span>
      </p>
    );
  }
  return <p className="admin-enquiry-stat-card__value">{String(numeric)}</p>;
}

export function EnquiryStatisticsCards({
  statistics,
  isLoading = false,
  className,
}: EnquiryStatisticsCardsProps) {
  return (
    <section
      className={cn("admin-enquiry-stats-panel", className)}
      aria-label="Enquiry statistics"
    >
      <div className="admin-enquiry-stats-grid" role="list">
        {CARD_DEFINITIONS.map((card) => {
          const rawValue = statistics?.[card.key];
          const numeric = typeof rawValue === "number" ? rawValue : 0;
          const { Icon } = card;

          return (
            <article
              key={card.key}
              className={cn("admin-enquiry-stat-card", `admin-enquiry-stat-card--${card.tone}`)}
              role="listitem"
            >
              <div className="admin-enquiry-stat-card__top">
                <div className="admin-enquiry-stat-card__icon-wrap" aria-hidden>
                  <Icon className="admin-enquiry-stat-card__icon" />
                </div>
                <p className="admin-enquiry-stat-card__label">{card.label}</p>
              </div>
              <div className="admin-enquiry-stat-card__footer">
                {isLoading ? (
                  <Skeleton className="admin-enquiry-stat-card__value-skeleton" />
                ) : (
                  <StatValue
                    cardKey={card.key}
                    isConversionRate={card.isConversionRate}
                    numeric={numeric}
                  />
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}