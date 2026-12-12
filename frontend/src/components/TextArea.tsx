import type { TextareaHTMLAttributes } from 'react';
import styles from './TextArea.module.css';

export type TextAreaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & {
  error?: boolean;
};

export function TextArea({
  error = false,
  disabled,
  className = '',
  ...props
}: TextAreaProps) {
  const stateClasses = disabled
    ? 'border-transparent bg-disabled text-content-muted'
    : error
      ? 'border-danger bg-field text-content hover:bg-field-hover focus:border-danger focus:bg-field-hover'
      : 'border-transparent bg-field text-content hover:bg-field-hover focus:border-accent focus:bg-field-hover';

  return (
    <textarea
      disabled={disabled}
      aria-invalid={error || undefined}
      className={`nebula-control ${styles.textarea} min-h-40 w-full resize-y rounded-control border-2 p-control-x shadow-block outline-none transition-colors placeholder:text-content-muted disabled:cursor-not-allowed ${stateClasses} ${className}`}
      {...props}
    />
  );
}
