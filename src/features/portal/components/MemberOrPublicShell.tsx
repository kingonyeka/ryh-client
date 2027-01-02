'use client';

import type { ReactNode } from 'react';

import { PageEntrance } from '@/components/ui/PageEntrance';
import { ConfirmationHeader } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';

import { PortalShell } from './PortalShell';

/**
 * Pages anyone with the link may open (CT·04 "Certificate check", a course and its previews): members get the portal with
 * its tabs; everyone else the plain frame with the logo and Help. Plain until the session is
 * known, so a visitor never sees the member tabs.
 */
export function MemberOrPublicShell({ children }: { children: ReactNode }) {
  const account = useAccount();
  if (account.data) return <PortalShell>{children}</PortalShell>;
  return (
    <div className="flex min-h-dvh flex-col bg-surface">
      <ConfirmationHeader />
      <PageEntrance className="flex flex-1 flex-col">{children}</PageEntrance>
    </div>
  );
}
