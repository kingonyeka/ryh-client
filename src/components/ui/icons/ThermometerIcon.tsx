import { IconBase, type IconProps } from './IconBase';

export function ThermometerIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M10 13.5V5a2 2 0 0 1 4 0v8.5a4 4 0 1 1-4 0Z" />
      <path d="M12 9v6" />
    </IconBase>
  );
}
