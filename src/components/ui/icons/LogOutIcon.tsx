import { IconBase, type IconProps } from './IconBase';

export function LogOutIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3" />
      <path d="M14 8l4 4-4 4M18 12H8" />
    </IconBase>
  );
}
