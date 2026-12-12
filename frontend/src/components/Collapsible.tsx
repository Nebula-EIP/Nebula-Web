'use client';

import { ChevronDown } from 'lucide-react';
import { useId, useState } from 'react';
import type { ReactNode } from 'react';

export type CollapsibleProps = {
  title: ReactNode;
  children: ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  disabled?: boolean;
  className?: string;
  onOpenChange?: (open: boolean) => void;
};

export function Collapsible({
  title,
  children,
  open,
  defaultOpen = false,
  disabled = false,
  className = '',
  onOpenChange,
}: CollapsibleProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const panelId = useId();
  const isOpen = open ?? internalOpen;

  function toggle() {
    const nextOpen = !isOpen;

    if (open === undefined) {
      setInternalOpen(nextOpen);
    }
    onOpenChange?.(nextOpen);
  }

  return (
    <div
      className={`nebula-control overflow-hidden rounded-control bg-surface text-content shadow-block ${className}`}
    >
      <button
        type="button"
        disabled={disabled}
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={toggle}
        className="group flex min-h-control w-full items-center justify-between gap-control-x bg-surface-muted px-control-x py-control-y text-left text-lg font-bold outline-none transition-colors hover:bg-field-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent disabled:cursor-not-allowed disabled:text-content-muted disabled:hover:bg-surface-muted"
      >
        <span>{title}</span>
        <ChevronDown
          aria-hidden="true"
          className={`size-5 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <div
        id={panelId}
        hidden={!isOpen}
        className="px-control-x py-4 text-content-secondary"
      >
        {children}
      </div>
    </div>
  );
}
