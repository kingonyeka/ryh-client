import { IconBase, type IconProps } from './IconBase';

export function BodyIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M9 21v-5H7.5L9 9h6l1.5 7H15v5" />
      <path d="M9 9 6 12M15 9l3 3" />
    </IconBase>
  );
}
