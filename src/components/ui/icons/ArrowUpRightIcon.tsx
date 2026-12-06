import { IconBase, type IconProps } from './IconBase';

/** Opens somewhere else (another site, a new tab). */
export function ArrowUpRightIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M7 17 17 7M8 7h9v9" />
    </IconBase>
  );
}
