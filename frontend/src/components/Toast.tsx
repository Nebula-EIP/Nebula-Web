'use client';

import * as ToastPrimitive from '@radix-ui/react-toast';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { IconButton } from './IconButton';

export type ToastVariant = 'info' | 'success' | 'error';

export type ToastProviderProps = {
  children: ReactNode;
  duration?: number;
};

export type ToastProps = {
  children: ReactNode;
  title?: ReactNode;
  variant?: ToastVariant;
  priority?: 'foreground' | 'background';
  duration?: number;
  open?: boolean;
  defaultOpen?: boolean;
  closeLabel?: string;
  className?: string;
  onOpenChange?: (open: boolean) => void;
};

const variantClasses: Record<ToastVariant, string> = {
  info: 'bg-accent',
  success: 'bg-success',
  error: 'bg-danger',
};

export function ToastProvider({
  children,
  duration = 5000,
}: ToastProviderProps) {
  return (
    <ToastPrimitive.Provider duration={duration} swipeDirection="right">
      {children}
      <ToastPrimitive.Viewport className="fixed bottom-4 left-4 right-4 z-[100] m-0 flex max-h-[calc(100vh_-_2rem)] list-none flex-col gap-3 outline-none sm:left-auto sm:w-96" />
    </ToastPrimitive.Provider>
  );
}

export function Toast({
  children,
  title,
  variant = 'info',
  priority = 'foreground',
  duration,
  open,
  defaultOpen = true,
  closeLabel = 'Dismiss notification',
  className = '',
  onOpenChange,
}: ToastProps) {
  return (
    <ToastPrimitive.Root
      type={priority}
      duration={duration}
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      className={`nebula-control flex w-full items-start gap-control-x rounded-control px-control-x py-control-y text-content shadow-block data-[swipe=cancel]:translate-x-0 data-[swipe=cancel]:transition-transform data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] ${variantClasses[variant]} ${className}`}
    >
      <div className="min-w-0 flex-1">
        {title ? (
          <ToastPrimitive.Title className="font-bold">
            {title}
          </ToastPrimitive.Title>
        ) : null}
        <ToastPrimitive.Description className="font-medium">
          {children}
        </ToastPrimitive.Description>
      </div>

      <ToastPrimitive.Close asChild>
        <IconButton
          icon={<X />}
          label={closeLabel}
          size="compact"
          variant="ghost"
          className="hover:bg-black/15 focus-visible:ring-content"
        />
      </ToastPrimitive.Close>
    </ToastPrimitive.Root>
  );
}
