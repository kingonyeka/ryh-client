import { IconBase, type IconProps } from './IconBase';

export function BowlIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M3 12h18a9 6 0 0 1-18 0Z" />
      <path d="M9 21h6" />
      <path d="M9 4c-1 1 1 2 0 3M12 3.5c-1 1 1 2 0 3M15 4c-1 1 1 2 0 3" />
    </IconBase>
  );
}
