'use client';

import { useId, useState } from 'react';

import { EyeIcon, EyeOffIcon, LockIcon } from './icons';
import { TextField, type TextFieldProps } from './TextField';

export type PasswordFieldProps = Omit<TextFieldProps, 'type' | 'leadingIcon' | 'trailingAction'> & {
  /** The lock on the left. Settings forms (PF·02) are drawn without it. */
  hasLockIcon?: boolean;
};

/** Password input with a lock icon and a button to show or hide what was typed. */
export function PasswordField({ id, label, hasLockIcon = true, ...props }: PasswordFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const [isVisible, setIsVisible] = useState(false);

  return (
    <TextField
      id={inputId}
      label={label}
      type={isVisible ? 'text' : 'password'}
      leadingIcon={hasLockIcon ? <LockIcon /> : undefined}
      trailingAction={
        <button
          type="button"
          aria-label={`Show ${label.toLowerCase()}`}
          aria-pressed={isVisible}
          aria-controls={inputId}
          onClick={() => setIsVisible((visible) => !visible)}
          className="flex size-10 items-center justify-center rounded-md text-heading focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {isVisible ? <EyeOffIcon /> : <EyeIcon />}
        </button>
      }
      {...props}
    />
  );
}
