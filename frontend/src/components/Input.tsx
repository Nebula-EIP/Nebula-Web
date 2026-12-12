import type { InputHTMLAttributes, ReactNode, Ref } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  ref?: Ref<HTMLInputElement>;
  icon?: ReactNode;
  trailingAction?: ReactNode;
  accentSide?: 'left' | 'right';
  error?: boolean;
  showPort?: boolean;
};

export function Input({
  ref,
  icon,
  trailingAction,
  accentSide = 'left',
  error = false,
  showPort = true,
  disabled,
  className = '',
  ...props
}: InputProps) {
  const indicatorPosition = accentSide === 'left' ? '-left-4' : '-right-4';
  const stateClasses = disabled
    ? 'border-transparent bg-disabled'
    : error
      ? 'border-danger hover:bg-field-hover focus-within:border-danger focus-within:bg-field-hover'
      : 'border-transparent hover:bg-field-hover focus-within:border-accent focus-within:bg-field-hover';

  return (
    <span
      data-spatial-anchor={accentSide}
      className="group relative isolate block w-full"
    >
      {showPort ? (
        <span
          aria-hidden="true"
          className={`absolute top-1/2 -z-10 size-port -translate-y-1/2 rounded-full transition-colors ${indicatorPosition} ${
            disabled
              ? 'bg-disabled'
              : error
                ? 'bg-danger'
                : 'bg-surface group-focus-within:bg-accent'
          }`}
        />
      ) : null}
      <span
        className={`nebula-control flex min-h-control w-full items-center overflow-hidden rounded-control border-2 bg-field px-control-x text-content shadow-block transition-colors ${stateClasses}`}
      >
        {icon ? (
          <span
            aria-hidden="true"
            className={`flex size-5 shrink-0 items-center justify-center [&>svg]:size-full ${
              disabled ? 'text-content-muted' : 'text-content-secondary'
            }`}
          >
            {icon}
          </span>
        ) : null}
        <input
          ref={ref}
          disabled={disabled}
          aria-invalid={error || undefined}
          className={`min-h-control min-w-0 flex-1 bg-transparent py-control-y text-left font-medium text-content outline-none placeholder:text-content-muted disabled:cursor-not-allowed disabled:text-content-muted ${
            icon ? 'ml-3' : ''
          } ${className}`}
          {...props}
        />
        {trailingAction ? (
          <span className="ml-2 flex shrink-0 items-center">
            {trailingAction}
          </span>
        ) : null}
      </span>
    </span>
  );
}
