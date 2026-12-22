import { IconBase, type IconProps } from './IconBase';

/** Trying something out: a lab flask with liquid in it. */
export function FlaskIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M9 3h6" />
      <path d="M10 3v6.5L4.6 18.2A1.8 1.8 0 0 0 6.1 21h11.8a1.8 1.8 0 0 0 1.5-2.8L14 9.5V3" />
      <path d="M7 15h10" />
    </IconBase>
  );
}
