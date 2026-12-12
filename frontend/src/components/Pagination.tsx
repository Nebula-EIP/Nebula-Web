'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export type PaginationProps = {
  totalPages: number;
  page?: number;
  defaultPage?: number;
  onPageChange?: (page: number) => void;
  className?: string;
  'aria-label'?: string;
};

type PageItem = number | 'ellipsis';

function getPageItems(currentPage: number, totalPages: number): PageItem[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, 5, 'ellipsis', totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      'ellipsis',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    'ellipsis',
    currentPage - 1,
    currentPage,
    currentPage + 1,
    'ellipsis',
    totalPages,
  ];
}

function clampPage(page: number, totalPages: number) {
  const wholePage = Number.isFinite(page) ? Math.floor(page) : 1;

  return Math.min(totalPages, Math.max(1, wholePage));
}

export function Pagination({
  totalPages,
  page,
  defaultPage = 1,
  onPageChange,
  className = '',
  'aria-label': ariaLabel = 'Pagination',
}: PaginationProps) {
  const [internalPage, setInternalPage] = useState(defaultPage);
  const safeTotalPages = Number.isFinite(totalPages)
    ? Math.max(0, Math.floor(totalPages))
    : 0;
  const currentPage = clampPage(page ?? internalPage, safeTotalPages);
  const items = getPageItems(currentPage, safeTotalPages);

  function changePage(nextPage: number) {
    const safePage = clampPage(nextPage, safeTotalPages);

    if (safePage === currentPage) {
      return;
    }

    if (page === undefined) {
      setInternalPage(safePage);
    }
    onPageChange?.(safePage);
  }

  if (safeTotalPages < 2) {
    return null;
  }

  return (
    <nav
      aria-label={ariaLabel}
      className={`nebula-control inline-flex min-h-control items-center gap-1 rounded-control bg-surface-muted px-3 py-2 text-content shadow-block ${className}`}
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={currentPage === 1}
        onClick={() => changePage(currentPage - 1)}
        className="flex size-control items-center justify-center rounded-lg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <ChevronLeft aria-hidden="true" className="size-6" />
      </button>
      {items.map((item, index) =>
        item === 'ellipsis' ? (
          <span
            key={`ellipsis-${index}`}
            className="flex size-control items-center justify-center text-xl"
            aria-hidden="true"
          >
            ···
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`Page ${item}`}
            aria-current={item === currentPage ? 'page' : undefined}
            onClick={() => changePage(item)}
            className="size-control rounded-lg text-lg font-bold outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent aria-[current=page]:bg-accent"
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="Next page"
        disabled={currentPage === safeTotalPages}
        onClick={() => changePage(currentPage + 1)}
        className="flex size-control items-center justify-center rounded-lg outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
      >
        <ChevronRight aria-hidden="true" className="size-6" />
      </button>
    </nav>
  );
}
