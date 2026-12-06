import { IconBase, type IconProps } from './IconBase';

export function BrainIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5a3 3 0 0 0-5.6-1.5A3 3 0 0 0 4 8a3 3 0 0 0 0 5 3 3 0 0 0 2.5 4.5A3 3 0 0 0 12 19Z" />
      <path d="M12 5a3 3 0 0 1 5.6-1.5A3 3 0 0 1 20 8a3 3 0 0 1 0 5 3 3 0 0 1-2.5 4.5A3 3 0 0 1 12 19Z" />
      <path d="M12 5v14M8 9h2M14 9h2M8 14h2M14 14h2" />
    </IconBase>
  );
}
