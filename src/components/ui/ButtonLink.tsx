import Link from 'next/link';
import type { ComponentProps } from 'react';

import { cn } from '@/lib/utils';

import { buttonClasses, type ButtonStyleOptions } from './Button';

export type ButtonLinkProps = ComponentProps<typeof Link> & Omit<ButtonStyleOptions, 'element'>;

/** Navigation that looks like a button. Use Button for actions, this for going somewhere. */
export function ButtonLink({ variant, size, isFullWidth, className, ...props }: ButtonLinkProps) {
  return (
    <Link
      className={cn(buttonClasses({ variant, size, isFullWidth, element: 'link' }), className)}
      {...props}
    />
  );
}
