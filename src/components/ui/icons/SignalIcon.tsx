import { IconBase, type IconProps } from './IconBase';

export function SignalIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M4 20v-3M9.3 20v-7M14.7 20V9M20 20V4" />
    </IconBase>
  );
}
