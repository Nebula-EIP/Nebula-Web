import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type IconButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'aria-label' | 'aria-pressed' | 'children'
> & {
  icon: ReactNode;
  label: string;
  pressed?: boolean;
  size?: 'control' | 'compact';
  variant?: 'solid' | 'ghost';
};

export function IconButton({
  icon,
  label,
  pressed,
  size = 'control',
  variant = 'solid',
  className = '',
  type = 'button',
  ...props
}: IconButtonProps) {
  const sizeClasses = size === 'compact' ? 'size-8' : 'size-control';
  const iconSizeClasses = size === 'compact' ? 'size-4' : 'size-6';
  const surfaceClasses = pressed
    ? 'bg-accent'
    : variant === 'ghost'
      ? 'bg-transparent hover:bg-surface-muted'
      : 'bg-surface hover:bg-accent';
  const depthClasses = variant === 'ghost' ? 'shadow-none' : 'shadow-block';
  const disabledClasses =
    variant === 'ghost' ? 'disabled:bg-transparent' : 'disabled:bg-disabled';

  return (
    <button
      type={type}
      aria-label={label}
      aria-pressed={pressed}
      className={`flex items-center justify-center rounded-control text-content outline-none transition-colors focus-visible:ring-2 focus-visible:ring-accent disabled:cursor-not-allowed disabled:text-content-muted ${sizeClasses} ${surfaceClasses} ${depthClasses} ${disabledClasses} ${className}`}
      {...props}
    >
      <span
        aria-hidden="true"
        className={`flex items-center justify-center [&>svg]:size-full ${iconSizeClasses}`}
      >
        {icon}
      </span>
    </button>
  );
}
