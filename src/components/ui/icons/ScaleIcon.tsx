import { IconBase, type IconProps } from './IconBase';

export function ScaleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="16" height="16" rx="3" />
      <path d="M8 10a4 4 0 0 1 8 0Z" />
      <path d="m12 10 1.5-2" />
    </IconBase>
  );
}
