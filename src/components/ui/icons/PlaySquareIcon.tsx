import { IconBase, type IconProps } from './IconBase';

export function PlaySquareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="m10.5 9 4 3-4 3z" />
    </IconBase>
  );
}
