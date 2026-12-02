import type { ReactNode } from 'react';

import { AuthFrame } from '@/components/ui/AuthFrame';

import { SIGNUP_ROUTE } from '../constants';
import { LoginSidePanel } from './LoginSidePanel';

const TOP_LINK = { href: SIGNUP_ROUTE, label: 'New to Reclaim? Create an account' };
const FOOTER = ['Reclaim Your Health', 'Member log in'] as const;

/** Page frame for log in, the sign-in link and password reset. */
export function LoginShell({ children }: { children: ReactNode }) {
  return (
    <AuthFrame sidePanel={<LoginSidePanel />} topLink={TOP_LINK} footer={FOOTER}>
      {children}
    </AuthFrame>
  );
}
