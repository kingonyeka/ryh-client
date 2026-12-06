import { BrandIcon, type BrandIconProps } from './BrandIcon';

/** The X (formerly Twitter) mark, outlined as the footer draws it. */
export function XLogoIcon(props: BrandIconProps) {
  return (
    <BrandIcon
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3.5 3h5.2l11.8 18h-5.2L3.5 3Z" />
      <path d="M20 3l-6.7 7.6M10.7 13.4 4 21" strokeLinecap="round" />
    </BrandIcon>
  );
}
