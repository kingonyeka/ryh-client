import { IconBase, type IconProps } from './IconBase';

/** A discount or credit. */
export function PercentSquareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="m9.5 14.5 5-5" />
      <circle cx="9.5" cy="9.5" r="0.75" />
      <circle cx="14.5" cy="14.5" r="0.75" />
    </IconBase>
  );
}
