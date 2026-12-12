import type { HTMLAttributes, ReactNode } from 'react';

export type CardProps = HTMLAttributes<HTMLDivElement> & {
  header?: ReactNode;
  children: ReactNode;
};

export function Card({
  header,
  children,
  className = '',
  ...props
}: CardProps) {
  return (
    <div
      className={`nebula-control overflow-hidden rounded-control bg-surface text-content shadow-block ${className}`}
      {...props}
    >
      {header ? (
        <div className="bg-surface-raised px-control-x py-3 text-center text-xl font-bold">
          {header}
        </div>
      ) : null}
      <div className="p-control-x">{children}</div>
    </div>
  );
}
