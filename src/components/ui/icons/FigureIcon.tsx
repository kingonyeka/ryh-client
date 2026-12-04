import { IconBase, type IconProps } from './IconBase';

export function FigureIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="4.5" r="2" />
      <path d="M10 21v-7H9V9h6v5h-1v7" />
      <path d="M9 9.5 5.5 12M15 9.5l3.5 2.5" />
    </IconBase>
  );
}
