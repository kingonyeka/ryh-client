import { IconBase, type IconProps } from './IconBase';

/** A printer. */
export function PrintIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 8V4h10v4M7 17H6a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-1" />
      <path d="M7 14h10v6H7z" />
    </IconBase>
  );
}
