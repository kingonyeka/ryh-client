import { BrandIcon, type BrandIconProps } from './BrandIcon';

export function InstagramIcon(props: BrandIconProps) {
  return (
    <BrandIcon {...props}>
      <path
        fillRule="evenodd"
        d="M8 2.5h8A5.5 5.5 0 0 1 21.5 8v8a5.5 5.5 0 0 1-5.5 5.5H8A5.5 5.5 0 0 1 2.5 16V8A5.5 5.5 0 0 1 8 2.5Zm0 1.8A3.7 3.7 0 0 0 4.3 8v8A3.7 3.7 0 0 0 8 19.7h8a3.7 3.7 0 0 0 3.7-3.7V8A3.7 3.7 0 0 0 16 4.3H8Zm4 3.4a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.6Zm0 1.8a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5Zm5-3a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z"
      />
    </BrandIcon>
  );
}
