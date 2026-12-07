'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { AUTH_LINKS } from '@/features/signup';
import { useAccount } from '@/hooks/useAccount';
import { cn } from '@/lib/utils';

const DASHBOARD_ROUTE = '/home';

type HeaderAccountLinkProps = {
  /** `bar`: the desktop header; `menu`: full width in the phone menu. */
  variant?: 'bar' | 'menu';
  onNavigate?: () => void;
};

/**
 * "Sign in" for visitors; "Dashboard" for members who are logged in (user). The logo always goes
 * to the landing page, so this is how members get back to their portal.
 */
export function HeaderAccountLink({ variant = 'bar', onNavigate }: HeaderAccountLinkProps) {
  const { data: account } = useAccount();
  const isLoggedIn = Boolean(account);

  return (
    <ButtonLink
      href={isLoggedIn ? DASHBOARD_ROUTE : AUTH_LINKS.login}
      variant="secondary"
      size="md"
      isFullWidth={variant === 'menu'}
      onClick={onNavigate}
      className={cn('text-label whitespace-nowrap', variant === 'bar' && 'px-5')}
    >
      {isLoggedIn ? 'Dashboard' : 'Sign in'}
    </ButtonLink>
  );
}
