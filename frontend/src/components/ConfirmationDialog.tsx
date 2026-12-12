'use client';

import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import type { ReactElement, ReactNode } from 'react';

export type ConfirmationDialogProps = {
  trigger: ReactElement;
  title: ReactNode;
  description: ReactNode;
  confirmLabel?: ReactNode;
  cancelLabel?: ReactNode;
  confirmVariant?: 'primary' | 'danger';
  onConfirm?: () => void;
  onCancel?: () => void;
};

export function ConfirmationDialog({
  trigger,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  confirmVariant = 'primary',
  onConfirm,
  onCancel,
}: ConfirmationDialogProps) {
  const confirmClasses =
    confirmVariant === 'danger'
      ? 'bg-danger hover:bg-danger/80'
      : 'bg-accent hover:bg-accent/80';

  return (
    <AlertDialogPrimitive.Root>
      <AlertDialogPrimitive.Trigger asChild>
        {trigger}
      </AlertDialogPrimitive.Trigger>

      <AlertDialogPrimitive.Portal>
        <AlertDialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/65" />
        <AlertDialogPrimitive.Content
          onEscapeKeyDown={onCancel}
          className="nebula-control fixed left-1/2 top-1/2 z-50 w-[calc(100%_-_3rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-control bg-surface text-content shadow-block outline-none"
        >
          <AlertDialogPrimitive.Title className="bg-surface-raised px-control-x py-3 text-center text-xl font-bold">
            {title}
          </AlertDialogPrimitive.Title>
          <div className="p-layout text-center">
            <AlertDialogPrimitive.Description className="text-lg font-medium text-content-secondary">
              {description}
            </AlertDialogPrimitive.Description>

            <div className="mt-layout flex flex-col-reverse justify-center gap-4 sm:flex-row">
              <AlertDialogPrimitive.Cancel
                onClick={onCancel}
                className="min-h-control min-w-32 rounded-control bg-surface-muted px-control-x py-control-y font-bold outline-none transition-colors hover:bg-field-hover focus-visible:ring-2 focus-visible:ring-content"
              >
                {cancelLabel}
              </AlertDialogPrimitive.Cancel>
              <AlertDialogPrimitive.Action
                onClick={onConfirm}
                className={`min-h-control min-w-32 rounded-control px-control-x py-control-y font-bold outline-none transition-colors focus-visible:ring-2 focus-visible:ring-content ${confirmClasses}`}
              >
                {confirmLabel}
              </AlertDialogPrimitive.Action>
            </div>
          </div>
        </AlertDialogPrimitive.Content>
      </AlertDialogPrimitive.Portal>
    </AlertDialogPrimitive.Root>
  );
}
