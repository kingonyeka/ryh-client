import { IconBase, type IconProps } from './IconBase';

export function LayersIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="8" y="3" width="13" height="13" rx="2" />
      <path d="M16 18v1a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2h1" />
    </IconBase>
  );
}
