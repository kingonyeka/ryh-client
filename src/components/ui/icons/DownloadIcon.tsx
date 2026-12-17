import { IconBase, type IconProps } from './IconBase';

/** An arrow into a tray: save a file. */
export function DownloadIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 9H7a3 3 0 0 0-3 3v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-6a3 3 0 0 0-3-3h-1" />
      <path d="M12 3v11M8 10.5l4 4 4-4" />
    </IconBase>
  );
}
