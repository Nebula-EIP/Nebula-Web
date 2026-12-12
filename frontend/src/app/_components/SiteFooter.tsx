import type { HTMLAttributes, ReactNode } from 'react';

export type SiteFooterProps = Omit<HTMLAttributes<HTMLElement>, 'children'> & {
  navigation?: ReactNode;
};

export function SiteFooter({
  navigation,
  className = '',
  ...props
}: SiteFooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      {...props}
      className={`nebula-control relative z-50 bg-surface px-control-x py-6 text-content-muted shadow-block-up ${className}`}
    >
      <div className="flex min-h-control flex-col items-center justify-center gap-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <p>© {currentYear} Nebula.</p>
        {navigation ? (
          <nav
            aria-label="Footer navigation"
            className="flex flex-wrap items-center justify-center gap-4 sm:justify-end"
          >
            {navigation}
          </nav>
        ) : null}
      </div>
    </footer>
  );
}
