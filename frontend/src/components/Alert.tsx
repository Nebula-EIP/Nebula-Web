'use client';

import type { HTMLAttributes, ReactNode } from 'react';
import { X } from 'lucide-react';
import { IconButton } from './IconButton';

export type AlertVariant = 'info' | 'success' | 'error';

export type AlertProps = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  variant?: AlertVariant;
  dismissLabel?: string;
  onDismiss?: () => void;
};

const variantClasses: Record<AlertVariant, string> = {
  info: 'bg-accent',
  success: 'bg-success',
  error: 'bg-danger',
};

export function Alert({
  children,
  variant = 'info',
  dismissLabel = 'Dismiss alert',
  onDismiss,
  role,
  className = '',
  ...props
}: AlertProps) {
  return (
    <div
      {...props}
      role={role ?? (variant === 'error' ? 'alert' : 'status')}
      className={`nebula-control flex min-h-control w-full items-center justify-between gap-control-x rounded-control px-control-x py-control-y font-medium text-content shadow-block ${variantClasses[variant]} ${className}`}
    >
      <div className="min-w-0 flex-1">{children}</div>
      {onDismiss ? (
        <IconButton
          icon={<X />}
          label={dismissLabel}
          size="compact"
          variant="ghost"
          onClick={onDismiss}
          className="hover:bg-black/15 focus-visible:ring-content"
        />
      ) : null}
    </div>
  );
}
