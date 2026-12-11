'use client';

import type { ReactNode } from 'react';

import { AuthFrame } from '@/components/ui/AuthFrame';
import { useNextPath } from '@/hooks/useNextPath';
import { withNext } from '@/lib/next-path';

import { AUTH_LINKS } from '../constants';
import { SignupSidePanel } from './SignupSidePanel';

const LOG_IN_LABEL = 'Already have an account? Log in';
const FOOTER = ['Reclaim Your Health', 'Create account'] as const;

/** Page frame for every /signup step. Log in keeps `?next=`, so the member still ends up there. */
export function SignupShell({ children }: { children: ReactNode }) {
  const topLink = { href: withNext(AUTH_LINKS.login, useNextPath()), label: LOG_IN_LABEL };
  return (
    <AuthFrame sidePanel={<SignupSidePanel />} topLink={topLink} footer={FOOTER}>
      {children}
    </AuthFrame>
  );
}
