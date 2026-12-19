import { cn } from '@/lib/utils';

import { TextField, type TextFieldProps } from './TextField';

type PhoneFieldProps = Omit<
  TextFieldProps,
  'type' | 'value' | 'onChange' | 'leadingIcon' | 'inputMode'
> & {
  /** The full number, "+" included ("+15550142290"), or "" when empty. */
  value: string;
  onValueChange: (value: string) => void;
};

const LEADING_PLUS = /^\s*\+/;

/**
 * A phone number with its "+" already there (feedback round 5): people type the country code
 * and number, and the field hands back the whole thing with the "+" in front.
 */
export function PhoneField({ value, onValueChange, inputClassName, ...props }: PhoneFieldProps) {
  return (
    <TextField
      {...props}
      type="tel"
      inputMode="tel"
      leadingIcon={<span className="text-base text-heading">+</span>}
      inputClassName={cn('pl-8', inputClassName)}
      value={value.replace(LEADING_PLUS, '')}
      onChange={(event) => {
        // A pasted "+1 555…" keeps one "+".
        const rest = event.target.value.replace(LEADING_PLUS, '');
        onValueChange(rest.trim() ? `+${rest}` : '');
      }}
    />
  );
}
