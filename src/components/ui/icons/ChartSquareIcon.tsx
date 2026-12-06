import { IconBase, type IconProps } from './IconBase';

/** Progress: a rising line in a rounded square, with a status dot. */
export function ChartSquareIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M16 3.5H8.5a5 5 0 0 0-5 5v7a5 5 0 0 0 5 5h7a5 5 0 0 0 5-5V8" />
      <path d="m7.5 15 3-3.5 2.5 2 3.5-4.5" />
      <circle cx="19" cy="5" r="1.75" />
    </IconBase>
  );
}
