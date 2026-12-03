import { IconBase, type IconProps } from './IconBase';

export function UploadIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 10H7a3 3 0 0 0-3 3v5a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-5a3 3 0 0 0-3-3h-1" />
      <path d="M12 15V4M8 8l4-4 4 4" />
    </IconBase>
  );
}
