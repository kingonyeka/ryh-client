import type { ReactNode } from 'react';

import { AuthFrame } from '@/components/ui/AuthFrame';

import { AUTH_LINKS } from '../constants';
import { SignupSidePanel } from './SignupSidePanel';

const TOP_LINK = { href: AUTH_LINKS.login, label: 'Already have an account? Log in' };
const FOOTER = ['Reclaim Your Health', 'Create account'] as const;

/** Page frame for every /signup step. */
export function SignupShell({ children }: { children: ReactNode }) {
  return (
    <AuthFrame sidePanel={<SignupSidePanel />} topLink={TOP_LINK} footer={FOOTER}>
      {children}
    </AuthFrame>
  );
}
