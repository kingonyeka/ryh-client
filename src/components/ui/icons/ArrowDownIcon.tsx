import { IconBase, type IconProps } from './IconBase';

/** Pointing down: a list's order ("Last opened first"). */
export function ArrowDownIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 5v14M6 13l6 6 6-6" />
    </IconBase>
  );
}
