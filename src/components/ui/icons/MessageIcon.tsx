import { IconBase, type IconProps } from './IconBase';

export function MessageIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 3.5a8.5 8.5 0 0 0-7.4 12.7L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5z" />
      <path d="M8.5 12h.01M12 12h.01M15.5 12h.01" />
    </IconBase>
  );
}
