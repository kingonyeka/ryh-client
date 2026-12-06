import type { ComponentType } from 'react';

import type { IconProps } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

type InfoCardIconProps = { icon: ComponentType<IconProps>; isAccent?: boolean; className?: string };

/** A 24px card icon: navy, or orange for the accented ones. */
export function InfoCardIcon({ icon: Icon, isAccent = false, className }: InfoCardIconProps) {
  return (
    <Icon className={cn('size-6', isAccent ? 'text-primary' : 'text-foreground', className)} />
  );
}
