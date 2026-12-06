import { IconBase, type IconProps } from './IconBase';

export function HeartPulseIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z" />
      <path d="M4.5 12H9l1.5-2.5 2 5 1.5-2.5h5.5" />
    </IconBase>
  );
}
