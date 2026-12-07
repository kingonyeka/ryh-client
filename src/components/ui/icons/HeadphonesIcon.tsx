import { IconBase, type IconProps } from './IconBase';

/** Audio: over-ear headphones. */
export function HeadphonesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
      <rect x="3.5" y="14" width="4" height="6.5" rx="1.5" />
      <rect x="16.5" y="14" width="4" height="6.5" rx="1.5" />
    </IconBase>
  );
}
