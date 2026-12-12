'use client';

import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import type { ReactElement, ReactNode } from 'react';

export type TooltipProps = {
  children: ReactElement;
  content: ReactNode;
  side?: 'top' | 'right' | 'bottom' | 'left';
  delayDuration?: number;
  contentClassName?: string;
};

export function Tooltip({
  children,
  content,
  side = 'top',
  delayDuration = 400,
  contentClassName = '',
}: TooltipProps) {
  return (
    <TooltipPrimitive.Provider delayDuration={delayDuration}>
      <TooltipPrimitive.Root>
        <TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>

        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Content
            side={side}
            sideOffset={8}
            collisionPadding={8}
            className={`nebula-control z-50 max-w-64 select-none rounded-lg bg-surface px-3 py-2 text-sm font-medium text-content shadow-block ${contentClassName}`}
          >
            {content}
            <TooltipPrimitive.Arrow
              aria-hidden="true"
              width={16}
              height={8}
              className="fill-surface"
            />
          </TooltipPrimitive.Content>
        </TooltipPrimitive.Portal>
      </TooltipPrimitive.Root>
    </TooltipPrimitive.Provider>
  );
}
