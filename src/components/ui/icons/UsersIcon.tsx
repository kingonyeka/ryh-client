import { IconBase, type IconProps } from './IconBase';

export function UsersIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="8" r="3" />
      <path d="M6 20v-1a6 6 0 0 1 12 0v1" />
      <circle cx="5" cy="9" r="2" />
      <path d="M2 18v-.5A3.5 3.5 0 0 1 5.5 14" />
      <circle cx="19" cy="9" r="2" />
      <path d="M22 18v-.5a3.5 3.5 0 0 0-3.5-3.5" />
    </IconBase>
  );
}
