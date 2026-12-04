import { IconBase, type IconProps } from './IconBase';

export function ClipboardPulseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="6" y="4" width="12" height="17" rx="2" />
      <path d="M10 4V3h4v1" />
      <path d="M9 13h1.5l1-2 1.5 4 1-2H15" />
    </IconBase>
  );
}
