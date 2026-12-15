import type { ReactNode } from 'react';

import type { ButtonVariant } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';

type PortalActionProps = {
  /** Missing while the page isn't built: the button then says "coming soon". */
  href: string | undefined;
  variant?: ButtonVariant;
  className?: string;
  children: ReactNode;
};

/** A button to a portal page, whether or not that page exists yet (see UPCOMING_PAGES). */
export function PortalAction({ href, variant, className, children }: PortalActionProps) {
  if (!href) {
    return (
      <ComingSoonButton variant={variant} className={className}>
        {children}
      </ComingSoonButton>
    );
  }
  return (
    <ButtonLink href={href} variant={variant} size="md" className={className}>
      {children}
    </ButtonLink>
  );
}
