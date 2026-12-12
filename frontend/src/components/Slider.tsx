'use client';

import { useState } from 'react';
import type { ChangeEvent, CSSProperties, InputHTMLAttributes } from 'react';
import styles from './Slider.module.css';

export type SliderProps = Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'type' | 'value' | 'defaultValue' | 'onChange'
> & {
  value?: number;
  defaultValue?: number;
  onChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  onValueChange?: (value: number) => void;
};

type SliderStyle = CSSProperties & {
  '--range-progress': string;
};

export function Slider({
  value,
  defaultValue = 50,
  min = 0,
  max = 100,
  onChange,
  onValueChange,
  className = '',
  style,
  ...props
}: SliderProps) {
  const numericMin = Number(min);
  const numericMax = Number(max);
  const [internalValue, setInternalValue] = useState(defaultValue);
  const currentValue = value ?? internalValue;
  const progress =
    ((currentValue - numericMin) / (numericMax - numericMin || 1)) * 100;
  const clampedProgress = Math.min(100, Math.max(0, progress));
  const sliderStyle: SliderStyle = {
    ...style,
    '--range-progress': `${clampedProgress}%`,
  };

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const nextValue = event.currentTarget.valueAsNumber;

    if (value === undefined) {
      setInternalValue(nextValue);
    }
    onValueChange?.(nextValue);
    onChange?.(event);
  }

  return (
    <div className="flex min-h-control w-full items-center rounded-control bg-surface px-control-x shadow-block">
      <input
        type="range"
        min={min}
        max={max}
        value={currentValue}
        onChange={handleChange}
        className={`${styles.slider} ${className}`}
        style={sliderStyle}
        {...props}
      />
    </div>
  );
}
