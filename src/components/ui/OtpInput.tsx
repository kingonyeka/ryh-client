'use client';

import { useRef, type ChangeEvent, type ClipboardEvent, type KeyboardEvent } from 'react';

import { cn } from '@/lib/utils';

const NON_DIGITS = /\D/g;

export type OtpInputProps = {
  /** One entry per box; '' for an empty box. */
  value: readonly string[];
  onChange: (value: string[]) => void;
  /** id of the visible text that names the code (e.g. "Verification code"). */
  labelledBy: string;
  describedBy?: string;
  /** id of the first box, so callers can move focus back to it. */
  id?: string;
  hasError?: boolean;
  isDisabled?: boolean;
  /** Lower boxes, closer together, for a dialog (DA·03). */
  isCompact?: boolean;
  className?: string;
};

/** One box per digit. Typing moves forward, Backspace moves back, pasting fills every box. */
export function OtpInput({
  value,
  onChange,
  labelledBy,
  describedBy,
  id,
  hasError = false,
  isDisabled = false,
  isCompact = false,
  className,
}: OtpInputProps) {
  const groupRef = useRef<HTMLDivElement>(null);
  const length = value.length;

  function focusBox(index: number) {
    const boxes = groupRef.current?.querySelectorAll('input');
    boxes?.item(Math.max(0, Math.min(index, length - 1)))?.focus();
  }

  // Writes digits from `start` onwards (one typed digit, a paste or an autofilled code).
  function fillFrom(start: number, digits: string) {
    const next = [...value];
    const accepted = digits.slice(0, length - start).split('');
    accepted.forEach((digit, offset) => {
      next[start + offset] = digit;
    });
    onChange(next);
    // istanbul ignore else -- `start` is a box index and `digits` is never empty here.
    if (accepted.length > 0) focusBox(start + accepted.length);
  }

  function handleChange(index: number) {
    return (event: ChangeEvent<HTMLInputElement>) => {
      const digits = event.target.value.replace(NON_DIGITS, '');
      if (digits === '') {
        onChange(value.map((digit, i) => (i === index ? '' : digit)));
        return;
      }
      // A box that already held a digit receives two characters; keep the newly typed one.
      const isReplacingOneDigit = digits.length === 2 && value[index] !== '';
      fillFrom(
        index,
        isReplacingOneDigit
          ? digits.replace(value[index] ?? /* istanbul ignore next -- one entry per box */ '', '')
          : digits,
      );
    };
  }

  function handleKeyDown(index: number) {
    return (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.key === 'Backspace' && value[index] === '' && index > 0) {
        event.preventDefault();
        onChange(value.map((digit, i) => (i === index - 1 ? '' : digit)));
        focusBox(index - 1);
      } else if (/^\d$/.test(event.key) && value[index] === event.key) {
        // Typing the digit the box already holds changes nothing, so React sends no change and
        // the focus would stay put (a code typed again after a wrong one came out jumbled).
        event.preventDefault();
        focusBox(index + 1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        focusBox(index - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        focusBox(index + 1);
      }
    };
  }

  function handlePaste(index: number) {
    return (event: ClipboardEvent<HTMLInputElement>) => {
      event.preventDefault();
      fillFrom(index, event.clipboardData.getData('text').replace(NON_DIGITS, ''));
    };
  }

  return (
    <div
      ref={groupRef}
      role="group"
      aria-labelledby={labelledBy}
      aria-describedby={describedBy}
      className={cn('flex', isCompact ? 'gap-2' : 'gap-3', className)}
    >
      {value.map((digit, index) => (
        <div key={index} className="relative min-w-0 flex-1">
          <input
            id={index === 0 ? id : undefined}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            autoComplete={index === 0 ? 'one-time-code' : 'off'}
            aria-label={`Digit ${index + 1} of ${length}`}
            aria-invalid={hasError || undefined}
            disabled={isDisabled}
            value={digit}
            onChange={handleChange(index)}
            onKeyDown={handleKeyDown(index)}
            onPaste={handlePaste(index)}
            onFocus={(event) => event.target.select()}
            className={cn(
              'h-11 w-full rounded-md border bg-background text-center text-title font-bold text-heading',
              isCompact ? 'md:h-12' : 'md:h-16 md:text-h2',
              'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus',
              'disabled:cursor-not-allowed disabled:bg-disabled disabled:text-on-disabled',
              hasError ? 'border-error-field' : 'border-border-field focus:border-border-focus',
            )}
          />
          {digit === '' && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 m-auto h-0.75 w-3 rounded-full bg-subtle"
            />
          )}
        </div>
      ))}
    </div>
  );
}
