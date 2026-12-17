import { IconBase, type IconProps } from './IconBase';

/** A cross in a rounded square: leave. */
export function CloseSquareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="m9.5 9.5 5 5M14.5 9.5l-5 5" />
    </IconBase>
  );
}
