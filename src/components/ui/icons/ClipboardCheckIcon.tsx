import { IconBase, type IconProps } from './IconBase';

/** A check-in: a clipboard with a tick. */
export function ClipboardCheckIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="8" y="2.5" width="8" height="4" rx="1" />
      <path d="M16 4.5h1.5A1.5 1.5 0 0 1 19 6v13.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 5 19.5V6a1.5 1.5 0 0 1 1.5-1.5H8" />
      <path d="m9 14 2 2 4-4" />
    </IconBase>
  );
}
