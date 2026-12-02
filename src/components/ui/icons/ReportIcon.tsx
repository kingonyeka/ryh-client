import { IconBase, type IconProps } from './IconBase';

export function ReportIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M9 9.5h6M9 12.5h6M9 15.5h3.5" />
    </IconBase>
  );
}
