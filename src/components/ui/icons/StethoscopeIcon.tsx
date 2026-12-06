import { IconBase, type IconProps } from './IconBase';

export function StethoscopeIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M6 3H5v5a5 5 0 0 0 10 0V3h-1" />
      <path d="M10 13v2a5 5 0 0 0 10 0v-2" />
      <circle cx="20" cy="11" r="2" />
    </IconBase>
  );
}
