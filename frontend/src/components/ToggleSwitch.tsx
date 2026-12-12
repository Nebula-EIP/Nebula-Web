import type { InputHTMLAttributes, ReactNode } from 'react';

export type ToggleSwitchProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'role'
> & {
  label: ReactNode;
};

export function ToggleSwitch({
  label,
  disabled,
  className = '',
  ...props
}: ToggleSwitchProps) {
  const interactionClasses = disabled
    ? ''
    : 'group-hover:outline-2 group-hover:outline-offset-2 group-hover:outline-accent peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent';

  return (
    <label
      className={`group nebula-control inline-flex min-h-control cursor-pointer items-center gap-control-x rounded-control bg-surface px-control-x py-control-y font-medium text-content shadow-block has-[:disabled]:cursor-not-allowed has-[:disabled]:opacity-50 ${className}`}
    >
      <input
        type="checkbox"
        role="switch"
        disabled={disabled}
        className="peer sr-only"
        {...props}
      />
      <span
        aria-hidden="true"
        className={`relative h-8 w-16 shrink-0 rounded-full bg-neutral transition-colors after:absolute after:left-1 after:top-1 after:size-6 after:rounded-full after:bg-content after:transition-transform peer-checked:bg-accent peer-checked:after:translate-x-8 ${interactionClasses}`}
      />
      <span>{label}</span>
    </label>
  );
}
