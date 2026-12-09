import { IconBase, type IconProps } from './IconBase';

export function PencilIcon(props: IconProps) {
  return (
    <IconBase {...props}>
      <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" />
      <path d="m14.5 5.5 3 3" />
    </IconBase>
  );
}
