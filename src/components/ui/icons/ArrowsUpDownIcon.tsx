import { IconBase, type IconProps } from './IconBase';

export function ArrowsUpDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 4v16M4 8l4-4 4 4" />
      <path d="M16 20V4M12 16l4 4 4-4" />
    </IconBase>
  );
}
