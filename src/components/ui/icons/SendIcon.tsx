import { IconBase, type IconProps } from './IconBase';

/** A paper plane: send. */
export function SendIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M21 3L10 14" />
      <path d="M21 3l-7 18-4-7-7-4 18-7z" />
    </IconBase>
  );
}
