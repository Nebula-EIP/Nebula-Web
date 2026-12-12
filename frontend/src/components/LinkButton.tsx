import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type AccentSide = 'left' | 'right';

export type LinkButtonProps = Omit<ComponentProps<typeof Link>, 'children'> & {
  children: ReactNode;
  icon?: ReactNode;
  accentSide?: AccentSide;
  showPort?: boolean;
  wrapperClassName?: string;
};

export function LinkButton({
  children,
  icon,
  accentSide = 'left',
  showPort = true,
  className = '',
  wrapperClassName = '',
  rel,
  target,
  ...props
}: LinkButtonProps) {
  const indicatorPosition = accentSide === 'left' ? '-left-4' : '-right-4';
  const safeRel = target === '_blank' ? (rel ?? 'noreferrer') : rel;

  return (
    <span className={`group relative inline-flex ${wrapperClassName}`}>
      {showPort ? (
        <span
          aria-hidden="true"
          className={`absolute top-1/2 z-0 size-port -translate-y-1/2 rounded-full bg-neutral transition-colors group-hover:bg-accent group-focus-within:bg-accent ${indicatorPosition}`}
        />
      ) : null}

      <Link
        className={`nebula-control relative z-10 flex min-h-control items-center justify-center rounded-control border-2 border-transparent bg-surface px-control-x py-control-y font-bold text-content shadow-block outline-none transition-colors hover:border-accent hover:bg-accent focus-visible:border-accent focus-visible:bg-accent ${icon ? 'gap-3' : ''} ${className}`}
        rel={safeRel}
        target={target}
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
        {target === '_blank' ? (
          <span className="sr-only"> (opens in a new tab)</span>
        ) : null}
      </Link>
    </span>
  );
}
