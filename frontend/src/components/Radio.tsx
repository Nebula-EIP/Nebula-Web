import type { InputHTMLAttributes, ReactNode } from 'react';

export type RadioProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'name' | 'type' | 'value'
> & {
  label: ReactNode;
  name: string;
  value: string;
};

export function Radio({
  label,
  name,
  value,
  disabled,
  className = '',
  ...props
}: RadioProps) {
  const indicatorClasses = disabled
    ? 'border-transparent'
    : 'border-transparent group-hover:border-accent peer-checked:border-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent';

  return (
    <label
      className={`group nebula-control inline-flex min-h-control cursor-pointer items-center gap-control-x rounded-control bg-surface px-control-x py-control-y font-medium text-content shadow-block has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ${className}`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        disabled={disabled}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 bg-neutral transition-colors after:size-5 after:scale-0 after:rounded-full after:bg-accent after:transition-transform peer-checked:after:scale-100 ${indicatorClasses}`}
      />
      <span>{label}</span>
    </label>
  );
}
