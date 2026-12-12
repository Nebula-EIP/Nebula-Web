'use client';

import * as SelectPrimitive from '@radix-ui/react-select';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';

export type SelectOption = {
  label: string;
  value: string;
  disabled?: boolean;
};

export type SelectProps = {
  id?: string;
  options: readonly SelectOption[];
  placeholder?: string;
  value?: string;
  defaultValue?: string;
  name?: string;
  required?: boolean;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  onValueChange?: (value: string) => void;
};

export function Select({
  id,
  options,
  placeholder = 'Select',
  value,
  defaultValue,
  name,
  required = false,
  disabled = false,
  error = false,
  className = '',
  'aria-label': ariaLabel,
  'aria-labelledby': ariaLabelledBy,
  onValueChange,
}: SelectProps) {
  const stateClasses = disabled
    ? 'border-transparent bg-disabled text-content-muted'
    : error
      ? 'border-danger hover:bg-field-hover focus:border-danger focus:bg-field-hover data-[state=open]:border-danger data-[state=open]:bg-field-hover'
      : 'border-transparent hover:bg-field-hover focus:border-accent focus:bg-field-hover data-[state=open]:border-accent data-[state=open]:bg-field-hover';

  return (
    <div className={`w-full ${className}`}>
      <SelectPrimitive.Root
        value={value}
        defaultValue={defaultValue}
        name={name}
        required={required}
        disabled={disabled}
        onValueChange={onValueChange}
      >
        <SelectPrimitive.Trigger
          id={id}
          aria-label={ariaLabel}
          aria-labelledby={ariaLabelledBy}
          aria-invalid={error || undefined}
          className={`group nebula-control relative flex min-h-control w-full items-center rounded-control border-2 bg-field px-control-x py-control-y pr-12 text-left font-medium text-content shadow-block outline-none transition-colors data-[placeholder]:text-content-muted disabled:cursor-not-allowed ${stateClasses}`}
        >
          <SelectPrimitive.Value placeholder={placeholder} />
          <SelectPrimitive.Icon asChild>
            <ChevronDown
              aria-hidden="true"
              className="absolute right-4 top-1/2 size-5 -translate-y-1/2 transition-transform group-data-[state=open]:rotate-180"
            />
          </SelectPrimitive.Icon>
        </SelectPrimitive.Trigger>

        <SelectPrimitive.Portal>
          <SelectPrimitive.Content
            position="popper"
            sideOffset={6}
            className="z-50 max-h-[var(--radix-select-content-available-height)] w-[var(--radix-select-trigger-width)] overflow-hidden rounded-control bg-surface-raised text-content shadow-block"
          >
            <SelectPrimitive.ScrollUpButton className="flex h-8 cursor-default items-center justify-center bg-surface-raised text-content-secondary">
              <ChevronUp aria-hidden="true" className="size-5" />
            </SelectPrimitive.ScrollUpButton>

            <SelectPrimitive.Viewport>
              {options.map((option) => (
                <SelectPrimitive.Item
                  key={option.value}
                  value={option.value}
                  disabled={option.disabled}
                  className="nebula-control relative flex min-h-control w-full cursor-pointer select-none items-center px-control-x py-control-y pr-12 text-left font-medium text-content outline-none transition-colors data-[highlighted]:bg-accent data-[state=checked]:bg-accent data-[disabled]:pointer-events-none data-[disabled]:cursor-not-allowed data-[disabled]:text-content-muted"
                >
                  <SelectPrimitive.ItemText>
                    {option.label}
                  </SelectPrimitive.ItemText>
                  <SelectPrimitive.ItemIndicator className="absolute right-4 inline-flex items-center justify-center">
                    <Check aria-hidden="true" className="size-5" />
                  </SelectPrimitive.ItemIndicator>
                </SelectPrimitive.Item>
              ))}
            </SelectPrimitive.Viewport>

            <SelectPrimitive.ScrollDownButton className="flex h-8 cursor-default items-center justify-center bg-surface-raised text-content-secondary">
              <ChevronDown aria-hidden="true" className="size-5" />
            </SelectPrimitive.ScrollDownButton>
          </SelectPrimitive.Content>
        </SelectPrimitive.Portal>
      </SelectPrimitive.Root>
    </div>
  );
}
