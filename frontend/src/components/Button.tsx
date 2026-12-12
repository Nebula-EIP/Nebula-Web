import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonStatus = 'default' | 'error' | 'loading';
type AccentSide = 'left' | 'right';

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  icon?: ReactNode;
  status?: ButtonStatus;
  accentSide?: AccentSide;
  showPort?: boolean;
  wrapperClassName?: string;
};

export function Button({
  children,
  icon,
  status = 'default',
  accentSide = 'left',
  showPort = true,
  disabled,
  className = '',
  wrapperClassName = '',
  ...props
}: ButtonProps) {
  const unavailable = disabled || status === 'loading';
  const indicatorPosition = accentSide === 'left' ? '-left-4' : '-right-4';
  const stateClasses = unavailable
    ? 'border-transparent bg-disabled text-content-muted'
    : status === 'error'
      ? 'border-danger'
      : 'border-transparent hover:border-accent hover:bg-accent focus-visible:border-accent focus-visible:bg-accent';
  const indicatorClasses =
    status === 'loading'
      ? 'border-2 border-accent bg-transparent'
      : disabled
        ? 'bg-field opacity-60'
        : status === 'error'
          ? 'bg-danger'
          : 'bg-neutral group-hover:bg-accent group-focus-within:bg-accent';

  return (
    <span className={`group relative inline-flex ${wrapperClassName}`}>
      {showPort ? (
        <span
          aria-hidden="true"
          className={`absolute top-1/2 z-0 size-port -translate-y-1/2 rounded-full transition-colors ${indicatorPosition} ${indicatorClasses}`}
        />
      ) : null}
      <button
        type="button"
        disabled={unavailable}
        aria-busy={status === 'loading' || undefined}
        className={`nebula-control relative z-10 flex min-h-control items-center justify-center rounded-control border-2 bg-surface px-control-x py-control-y font-bold text-content shadow-block transition-colors focus-visible:outline-none disabled:cursor-not-allowed ${icon ? 'gap-3' : ''} ${stateClasses} ${className}`}
        {...props}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className="flex size-5 shrink-0 items-center justify-center [&>svg]:size-full"
          >
            {icon}
          </span>
        ) : null}
        {children}
      </button>
    </span>
  );
}
