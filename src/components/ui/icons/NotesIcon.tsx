import { IconBase, type IconProps } from './IconBase';

/** Transcript or workbook: lines of text in a rounded square. */
export function NotesIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <path d="M8.5 9h4M8.5 12h7M8.5 15h7" />
    </IconBase>
  );
}
