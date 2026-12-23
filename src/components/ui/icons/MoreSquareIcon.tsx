import { IconBase, type IconProps } from './IconBase';

/** Three dots in a rounded square: more options. */
export function MoreSquareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="4" y="4" width="16" height="16" rx="4" />
      <path d="M9 13.5h.01M12 10.5h.01M15 13.5h.01" strokeWidth={2.5} />
    </IconBase>
  );
}
