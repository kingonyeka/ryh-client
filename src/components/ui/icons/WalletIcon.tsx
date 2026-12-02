import { IconBase, type IconProps } from './IconBase';

export function WalletIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M19 7V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-1" />
      <path d="M14 9h6a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-6a3.5 3.5 0 0 1 0-7z" />
      <circle cx="15.5" cy="12.5" r="0.75" />
    </IconBase>
  );
}
