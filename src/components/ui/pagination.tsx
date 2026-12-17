"use client";

import { HiOutlineChevronLeft, HiOutlineChevronRight } from "react-icons/hi2";
import { Button } from "@/components/ui/button";
import type { PaginationMeta } from "@/types/api.types";
import { cn } from "@/lib/utils/cn";

interface PaginationProps {
  meta: PaginationMeta;
  onPageChange: (page: number) => void;
  className?: string;
}

function formatItemRange(meta: PaginationMeta): string {
  if (meta.totalItems === 0) return "No results";

  const start = (meta.currentPage - 1) * meta.perPage + 1;
  const end = Math.min(meta.currentPage * meta.perPage, meta.totalItems);

  if (start === end) return `${start} of ${meta.totalItems}`;
  return `${start}–${end} of ${meta.totalItems}`;
}

export function Pagination({ meta, onPageChange, className }: PaginationProps) {
  const rangeLabel = formatItemRange(meta);
  const showPageCount = meta.totalPages > 1;

  return (
    <nav className={cn("admin-pagination", className)} aria-label="Pagination">
      <p className="admin-pagination-summary">
        <span className="admin-pagination-range">{rangeLabel}</span>
        {showPageCount ? (
          <>
            <span className="admin-pagination-separator" aria-hidden>
              ·
            </span>
            <span className="admin-pagination-pages">
              Page {meta.currentPage} of {meta.totalPages}
            </span>
          </>
        ) : null}
      </p>

      <div className="admin-pagination-actions">
        <Button
          variant="ghost"
          size="sm"
          className="admin-pagination-action"
          disabled={!meta.hasPreviousPage}
          onClick={() => onPageChange(meta.currentPage - 1)}
          aria-label="Previous page"
        >
          <HiOutlineChevronLeft className="h-4 w-4 shrink-0" aria-hidden />
          <span className="admin-pagination-action-label">Previous</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="admin-pagination-action"
          disabled={!meta.hasNextPage}
          onClick={() => onPageChange(meta.currentPage + 1)}
          aria-label="Next page"
        >
          <span className="admin-pagination-action-label">Next</span>
          <HiOutlineChevronRight className="h-4 w-4 shrink-0" aria-hidden />
        </Button>
      </div>
    </nav>
  );
}