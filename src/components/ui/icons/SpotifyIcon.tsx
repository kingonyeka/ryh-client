import { useId } from 'react';

import { BrandIcon, type BrandIconProps } from './BrandIcon';

export function SpotifyIcon(props: BrandIconProps) {
  const maskId = useId();
  return (
    <BrandIcon {...props}>
      <mask id={maskId}>
        <circle cx="12" cy="12" r="10" fill="white" />
        <g fill="none" stroke="black" strokeLinecap="round">
          <path d="M6.5 9.2c3.8-1.2 8-.9 11.2.9" strokeWidth={2.1} />
          <path d="M7.1 12.6c3.1-.9 6.6-.6 9.3.9" strokeWidth={1.8} />
          <path d="M7.8 15.8c2.5-.7 5.1-.4 7.3.7" strokeWidth={1.5} />
        </g>
      </mask>
      <circle cx="12" cy="12" r="10" mask={`url(#${maskId})`} />
    </BrandIcon>
  );
}
