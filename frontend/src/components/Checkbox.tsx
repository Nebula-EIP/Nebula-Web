import { Check } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode } from 'react';

export type CheckboxProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'aria-invalid' | 'type'
> & {
  label: ReactNode;
  error?: boolean;
};

export function Checkbox({
  label,
  error = false,
  disabled,
  className = '',
  ...props
}: CheckboxProps) {
  const stateClasses = disabled
    ? 'border-transparent bg-disabled peer-checked:border-transparent peer-checked:bg-disabled peer-checked:text-content-muted'
    : error
      ? 'border-danger bg-neutral peer-checked:border-danger peer-checked:bg-danger peer-checked:text-content peer-focus-visible:outline-danger'
      : 'border-transparent bg-neutral group-hover:border-accent peer-checked:border-accent peer-checked:bg-accent peer-checked:text-content peer-focus-visible:outline-accent';

  return (
    <label
      className={`group nebula-control inline-flex min-h-control cursor-pointer items-center gap-control-x rounded-control bg-surface px-control-x py-control-y font-medium text-content shadow-block has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ${className}`}
    >
      <input
        type="checkbox"
        disabled={disabled}
        aria-invalid={error || undefined}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-md border-2 text-transparent transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 ${stateClasses}`}
      >
        <Check className="size-5" />
      </span>
      <span>{label}</span>
    </label>
  );
}
