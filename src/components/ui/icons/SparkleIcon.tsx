import { IconBase, type IconProps } from './IconBase';

/** A four-point sparkle with a small one beside it ("Evidence-based"). */
export function SparkleIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M11 5c.6 4.2 2.8 6.4 7 7-4.2.6-6.4 2.8-7 7-.6-4.2-2.8-6.4-7-7 4.2-.6 6.4-2.8 7-7Z" />
      <path d="M19 2v4M17 4h4" />
    </IconBase>
  );
}
