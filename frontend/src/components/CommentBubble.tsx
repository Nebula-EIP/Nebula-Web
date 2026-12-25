import type { HTMLAttributes, ReactNode } from 'react';

export type CommentPointerSide = 'top' | 'right' | 'bottom' | 'left';
export type CommentBubbleVariant = 'default' | 'success' | 'error';

export type CommentBubbleProps = Omit<
  HTMLAttributes<HTMLDivElement>,
  'children'
> & {
  children: ReactNode;
  pointerSide?: CommentPointerSide;
  spatialDragHandle?: boolean;
  variant?: CommentBubbleVariant;
};

const pointerPositionClasses: Record<CommentPointerSide, string> = {
  top: '-top-2 left-1/2 -translate-x-1/2 border-x-[8px] border-b-[8px] border-x-transparent',
  right:
    '-right-2 top-1/2 -translate-y-1/2 border-y-[8px] border-l-[8px] border-y-transparent',
  bottom:
    '-bottom-2 left-1/2 -translate-x-1/2 border-x-[8px] border-t-[8px] border-x-transparent',
  left: '-left-2 top-1/2 -translate-y-1/2 border-y-[8px] border-r-[8px] border-y-transparent',
};

const pointerColorClasses: Record<
  CommentBubbleVariant,
  Record<CommentPointerSide, string>
> = {
  default: {
    top: 'border-b-surface',
    right: 'border-l-surface',
    bottom: 'border-t-surface',
    left: 'border-r-surface',
  },
  success: {
    top: 'border-b-success',
    right: 'border-l-success',
    bottom: 'border-t-success',
    left: 'border-r-success',
  },
  error: {
    top: 'border-b-danger',
    right: 'border-l-danger',
    bottom: 'border-t-danger',
    left: 'border-r-danger',
  },
};

export function CommentBubble({
  children,
  pointerSide = 'bottom',
  spatialDragHandle = false,
  variant = 'default',
  className = '',
  ...props
}: CommentBubbleProps) {
  const surfaceClasses =
    variant === 'error'
      ? 'bg-danger'
      : variant === 'success'
        ? 'bg-success'
        : 'bg-surface';

  return (
    <div
      {...props}
      data-spatial-drag-handle={spatialDragHandle || undefined}
      className={`nebula-control relative isolate inline-block max-w-80 select-none rounded-lg px-3 py-2 text-sm font-medium text-content shadow-block ${surfaceClasses} ${className}`}
    >
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute size-0 ${pointerPositionClasses[pointerSide]} ${pointerColorClasses[variant][pointerSide]}`}
      />
      <div className="relative z-10">{children}</div>
    </div>
  );
}
