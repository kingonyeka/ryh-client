import { IconBase, type IconProps } from './IconBase';

export function PlayCircleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m10.5 9 4.5 3-4.5 3z" />
    </IconBase>
  );
}
