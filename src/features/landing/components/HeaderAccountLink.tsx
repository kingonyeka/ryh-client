'use client';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { Skeleton } from '@/components/ui/Skeleton';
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
  const { data: account, isPending, failureCount } = useAccount();
  const isLoggedIn = Boolean(account);

  // Until we know who's here, the button shimmers rather than flipping from "Sign in" (user). After
  // a first failure it's "Sign in" while the app keeps trying: that can take a minute.
  if (isPending && failureCount === 0) {
    return (
      <span
        role="status"
        aria-label="Loading your account"
        className={cn(variant === 'menu' && 'w-full')}
      >
        <Skeleton className={cn('h-12', variant === 'menu' ? 'w-full' : 'w-28')} />
      </span>
    );
  }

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
