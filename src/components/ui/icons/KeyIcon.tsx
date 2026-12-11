import { IconBase, type IconProps } from './IconBase';

export function KeyIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="6" width="18" height="12" rx="6" />
      <circle cx="9" cy="12" r="2" />
      <path d="M11 12h7M16 12v2" />
    </IconBase>
  );
}
