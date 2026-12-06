import { IconBase, type IconProps } from './IconBase';

type StarIconProps = IconProps & {
  /** Solid star (ratings) instead of the outline. */
  isFilled?: boolean;
};

export function StarIcon({ isFilled = false, ...props }: StarIconProps) {
  return (
    <IconBase {...props} {...(isFilled && { fill: 'currentColor', stroke: 'none' })}>
      <path d="m12 2 3.1 6.3 6.9 1-5 4.9 1.2 6.9-6.2-3.3-6.2 3.3L7 14.2 2 9.3l6.9-1L12 2Z" />
    </IconBase>
  );
}
