'use client';

import { useId, useState } from 'react';

import { EyeIcon, EyeOffIcon, LockIcon } from './icons';
import { TextField, type TextFieldProps } from './TextField';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'leadingIcon' | 'trailingAction'>;

/** Password input with a lock icon and a button to show or hide what was typed. */
export function PasswordField({ id, label, ...props }: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      id={inputId}
      label={label}
      type={isVisible ? 'text' : 'password'}
      leadingIcon={<LockIcon />}
      trailingAction={
        <button
          type="button"
          aria-label={`Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          aria-controls={inputId}
          onClick={() => setIsVisible((visible) => !visible)}
          className="flex size-10 items-center justify-center rounded-md text-ink-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500"
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
      {...props}
    />
  );
}
