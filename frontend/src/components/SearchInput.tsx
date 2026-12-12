'use client';

import { Search, X } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { IconButton } from './IconButton';
import { Input, type InputProps } from './Input';
import styles from './SearchInput.module.css';

export type SearchInputProps = Omit<
  InputProps,
  | 'defaultValue'
  | 'icon'
  | 'onChange'
  | 'ref'
  | 'trailingAction'
  | 'type'
  | 'value'
> & {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
};

export function SearchInput({
  value,
  defaultValue = '',
  onValueChange,
  accentSide = 'right',
  className = '',
  placeholder = 'Search here...',
  disabled,
  readOnly,
  ...props
}: SearchInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const controlled = value !== undefined;
  const currentValue = controlled ? value : internalValue;

  function updateValue(nextValue: string) {
    if (!controlled) setInternalValue(nextValue);
    onValueChange?.(nextValue);
  }

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    updateValue(event.currentTarget.value);
  }

  function handleClear() {
    updateValue('');
    inputRef.current?.focus();
  }

  return (
    <Input
      {...props}
      ref={inputRef}
      type="search"
      icon={<Search />}
      trailingAction={
        currentValue && !disabled && !readOnly ? (
          <IconButton
            icon={<X />}
            label="Clear search"
            size="compact"
            variant="ghost"
            onClick={handleClear}
          />
        ) : null
      }
      value={currentValue}
      onChange={handleChange}
      accentSide={accentSide}
      className={`${styles.search} ${className}`}
      placeholder={placeholder}
      disabled={disabled}
      readOnly={readOnly}
    />
  );
}
