import { IconBase, type IconProps } from './IconBase';

/** Payment or credit: a bank card. */
export function CardIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="5.5" width="18" height="13" rx="3" />
      <path d="M3 10h18M7 14.5h4" />
    </IconBase>
  );
}
