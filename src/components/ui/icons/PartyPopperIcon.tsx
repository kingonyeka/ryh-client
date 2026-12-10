import { IconBase, type IconProps } from './IconBase';

/** A party popper: stands in for screen 14's illustration until it is exported. */
export function PartyPopperIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M5.8 11.3L2 22l10.7-3.8" />
      <path d="M4 3h.01M22 8h.01M15 2h.01M22 20h.01" />
      <path d="M22 2l-2.2.8a2.9 2.9 0 0 0-1.9 3.2c.1.9-.6 1.7-1.5 1.7h-.4c-.9 0-1.6.7-1.7 1.6L14 11" />
      <path d="M22 13l-.8-.3c-.9-.3-1.8.2-2.1 1.1-.2.6-.8 1.1-1.5 1.1H17" />
      <path d="M11 2l.3.8c.3.9-.2 1.8-1.1 2.1-.6.2-1.1.8-1.1 1.5V7" />
      <path d="M11 13c1.9 1.9 2.8 4.2 2 5-.8.8-3.1-.1-5-2-1.9-1.9-2.8-4.2-2-5 .8-.8 3.1.1 5 2z" />
    </IconBase>
  );
}
