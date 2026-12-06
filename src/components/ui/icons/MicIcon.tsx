import { IconBase, type IconProps } from './IconBase';

/** Audio: a microphone on its stand. */
export function MicIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M8 12V9a4 4 0 0 1 8 0v3" />
      <path d="M5.5 12h13a6.5 6.5 0 0 1-13 0" />
      <path d="M12 18.5V21" />
    </IconBase>
  );
}
