import { IconBase, type IconProps } from './IconBase';

/** A paper clip: attach a file. */
export function PaperclipIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M20 11.5 12.2 19.3a5 5 0 0 1-7.1-7.1l8-8a3.3 3.3 0 0 1 4.7 4.7l-8 8a1.7 1.7 0 0 1-2.4-2.4l7.3-7.2" />
    </IconBase>
  );
}
