import { IconBase, type IconProps } from './IconBase';

export function LinkIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 14a4.5 4.5 0 0 0 6.36 0l3-3a4.5 4.5 0 0 0-6.36-6.36l-1.25 1.25" />
      <path d="M14 10a4.5 4.5 0 0 0-6.36 0l-3 3a4.5 4.5 0 0 0 6.36 6.36l1.25-1.25" />
    </IconBase>
  );
}
