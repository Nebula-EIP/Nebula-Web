'use client';

import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import type { ReactNode } from 'react';

export type AccordionItem = {
  value: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
};

export type AccordionHeadingLevel = 2 | 3 | 4 | 5 | 6;

export type AccordionProps = {
  items: readonly AccordionItem[];
  value?: string;
  defaultValue?: string;
  collapsible?: boolean;
  headingLevel?: AccordionHeadingLevel;
  className?: string;
  onValueChange?: (value: string) => void;
};

export function Accordion({
  items,
  value,
  defaultValue,
  collapsible = true,
  headingLevel = 3,
  className = '',
  onValueChange,
}: AccordionProps) {
  const Heading = `h${headingLevel}` as const;

  return (
    <AccordionPrimitive.Root
      type="single"
      value={value}
      defaultValue={defaultValue}
      collapsible={collapsible}
      onValueChange={onValueChange}
      className={`nebula-control flex w-full flex-col gap-4 ${className}`}
    >
      {items.map((item) => (
        <AccordionPrimitive.Item
          key={item.value}
          value={item.value}
          disabled={item.disabled}
          className="overflow-hidden rounded-control bg-surface text-content shadow-block"
        >
          <AccordionPrimitive.Header asChild>
            <Heading>
              <AccordionPrimitive.Trigger className="group flex min-h-control w-full items-center justify-between gap-control-x bg-surface-muted px-control-x py-control-y text-left text-lg font-bold outline-none transition-colors hover:bg-field-hover focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent data-[disabled]:cursor-not-allowed data-[disabled]:text-content-muted data-[disabled]:hover:bg-surface-muted">
                <span>{item.title}</span>
                <ChevronDown
                  aria-hidden="true"
                  className="size-5 shrink-0 transition-transform group-data-[state=open]:rotate-180"
                />
              </AccordionPrimitive.Trigger>
            </Heading>
          </AccordionPrimitive.Header>

          <AccordionPrimitive.Content
            forceMount
            className="overflow-hidden text-content-secondary data-[state=closed]:hidden"
          >
            <div className="px-control-x py-4">{item.content}</div>
          </AccordionPrimitive.Content>
        </AccordionPrimitive.Item>
      ))}
    </AccordionPrimitive.Root>
  );
}
