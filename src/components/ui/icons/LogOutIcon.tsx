import { IconBase, type IconProps } from './IconBase';

export function LogOutIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3" />
      <path d="M10 8l-4 4 4 4M6 12h10" />
    </IconBase>
  );
}
