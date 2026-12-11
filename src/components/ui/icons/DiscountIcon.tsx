import { IconBase, type IconProps } from './IconBase';

/** A percent sign in a rounded square: a credit or discount. */
export function DiscountIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M9 15l6-6" />
      <circle cx="9.5" cy="9.5" r="0.5" />
      <circle cx="14.5" cy="14.5" r="0.5" />
    </IconBase>
  );
}
