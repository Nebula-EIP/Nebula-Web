'use client';

import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import { IconButton } from './IconButton';
import { Input } from './Input';
import type { InputProps } from './Input';

export type PasswordInputProps = Omit<InputProps, 'trailingAction' | 'type'>;

export function PasswordInput({ id, disabled, ...props }: PasswordInputProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? 'Hide password' : 'Show password';

  return (
    <Input
      {...props}
      id={id}
      disabled={disabled}
      type={visible ? 'text' : 'password'}
      trailingAction={
        <IconButton
          aria-controls={id}
          disabled={disabled}
          icon={visible ? <EyeOff /> : <Eye />}
          label={label}
          size="compact"
          variant="ghost"
          onClick={() => setVisible((current) => !current)}
        />
      }
    />
  );
}
