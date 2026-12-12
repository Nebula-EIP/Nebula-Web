import type { ReactNode } from 'react';
import { CommentBubble } from './CommentBubble';

export type FormFieldProps = {
  children: ReactNode;
  label: ReactNode;
  htmlFor: string;
  error?: ReactNode;
  errorId?: string;
  className?: string;
};

export function FormField({
  children,
  label,
  htmlFor,
  error,
  errorId,
  className = '',
}: FormFieldProps) {
  return (
    <div className={`w-full ${className}`}>
      <label
        htmlFor={htmlFor}
        className="mb-2 inline-flex rounded-lg bg-surface px-3 py-2 text-label font-bold text-content shadow-block"
      >
        {label}
      </label>
      {children}
      {error ? (
        <CommentBubble
          id={errorId}
          role="alert"
          pointerSide="top"
          variant="error"
          className="mx-auto mt-2"
        >
          {error}
        </CommentBubble>
      ) : null}
    </div>
  );
}
