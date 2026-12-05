import { IconBase, type IconProps } from './IconBase';

export function BarChartIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M8 16v-3M12 16V8M16 16v-5" />
    </IconBase>
  );
}
