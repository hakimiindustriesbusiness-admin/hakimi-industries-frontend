"use client";

import type { QuotationStatistics } from "@/features/admin/sales/quotations/types/quotation.types";
import { QuotationStatGlyph } from "@/features/admin/sales/quotations/components/quotation-stat-glyphs";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils/cn";

interface QuotationStatisticsCardsProps {
  statistics?: QuotationStatistics | null;
  isLoading?: boolean;
  className?: string;
}

type CardVariant = "total" | "pipeline" | "accepted" | "progress";

type CardDefinition = {
  id: CardVariant;
  label: string;
  hint: string;
};

function acceptanceRatePercent(statistics?: QuotationStatistics | null): number {
  const accepted = statistics?.byStatus.accepted ?? 0;
  const rejected = statistics?.byStatus.rejected ?? 0;
  const decided = accepted + rejected;
  if (decided <= 0) return 0;
  return (accepted / decided) * 100;
}

const CARD_DEFINITIONS: CardDefinition[] = [
  { id: "total", label: "Total quotations", hint: "All records in the system" },
  { id: "pipeline", label: "In pipeline", hint: "Draft and sent awaiting outcome" },
  { id: "accepted", label: "Accepted", hint: "Won quotations" },
  { id: "progress", label: "Win rate", hint: "Accepted vs rejected decisions" },
];

function pipelineValue(statistics?: QuotationStatistics | null): number {
  const draft = statistics?.byStatus.draft ?? 0;
  const sent = statistics?.byStatus.sent ?? 0;
  return draft + sent;
}

function pipelineMeta(statistics?: QuotationStatistics | null): string {
  const draft = statistics?.byStatus.draft ?? 0;
  const sent = statistics?.byStatus.sent ?? 0;
  return `${draft} draft · ${sent} sent`;
}

function acceptedMeta(statistics?: QuotationStatistics | null): string {
  const rejected = statistics?.byStatus.rejected ?? 0;
  return `${rejected} rejected`;
}

export function QuotationStatisticsCards({
  statistics,
  isLoading = false,
  className,
}: QuotationStatisticsCardsProps) {
  const acceptanceRate = acceptanceRatePercent(statistics);

  return (
    <section className={cn("admin-quotation-stats", className)} aria-label="Quotation statistics">
      <div className="admin-quotation-stats__grid" role="list">
        {CARD_DEFINITIONS.map((card) => {
          const isProgress = card.id === "progress";
          const value =
            card.id === "total"
              ? statistics?.total ?? 0
              : card.id === "pipeline"
                ? pipelineValue(statistics)
                : statistics?.byStatus.accepted ?? 0;

          const meta =
            card.id === "pipeline"
              ? pipelineMeta(statistics)
              : card.id === "accepted"
                ? acceptedMeta(statistics)
                : null;

          return (
            <article
              key={card.id}
              title={card.hint}
              className={cn(
                "admin-quotation-stats__card",
                `admin-quotation-stats__card--${card.id}`,
              )}
              role="listitem"
            >
              <div className="admin-quotation-stats__card-shine" aria-hidden />
              <div className="admin-quotation-stats__media" aria-hidden>
                <QuotationStatGlyph
                  variant={card.id}
                  className="admin-quotation-stats__glyph"
                  winRate={acceptanceRate}
                />
              </div>
              <div className="admin-quotation-stats__body">
                <p className="admin-quotation-stats__label">{card.label}</p>
                {isLoading ? (
                  <Skeleton className="admin-quotation-stats__value-skeleton" />
                ) : isProgress ? (
                  <>
                    <p className="admin-quotation-stats__value admin-quotation-stats__value--rate">
                      <span>{acceptanceRate.toFixed(1)}</span>
                      <span className="admin-quotation-stats__value-unit">%</span>
                    </p>
                    <div
                      className="admin-quotation-stats__progress"
                      role="progressbar"
                      aria-valuenow={Math.round(acceptanceRate)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-label="Win rate"
                    >
                      <div
                        className="admin-quotation-stats__progress-fill"
                        style={{
                          width: `${Math.min(100, Math.max(0, acceptanceRate))}%`,
                        }}
                      />
                    </div>
                  </>
                ) : (
                  <p className="admin-quotation-stats__value">{value}</p>
                )}
                {!isLoading && meta ? (
                  <p className="admin-quotation-stats__meta">{meta}</p>
                ) : isLoading ? (
                  <Skeleton className="admin-quotation-stats__meta-skeleton" />
                ) : null}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}