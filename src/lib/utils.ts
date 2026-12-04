import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// Custom type-scale names from globals.css (`--text-*`). Without registering them, tailwind-merge
// reads `text-body` as a colour and drops it when combined with `text-foreground`.
const FONT_SIZES = [
  'display',
  'display-xl',
  'display-lg',
  'display-d3',
  'display-d4',
  'display-d7',
  'tagline',
  'h1',
  'h1-mobile',
  'h2',
  'h3',
  'subheading',
  'title',
  'body-lg',
  'body-md',
  'body',
  'body-compact',
  'body-sm',
  'label',
  'caption',
  'eyebrow',
  'overline',
];

const twMerge = extendTailwindMerge({
  extend: { classGroups: { 'font-size': [{ text: FONT_SIZES }] } },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
