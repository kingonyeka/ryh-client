'use client';

import { useSelectedLayoutSegment } from 'next/navigation';
import type { ReactNode } from 'react';

import { AuthFrame } from '@/components/ui/AuthFrame';

import { SIGNUP_ROUTE } from '../constants';
import { LoginSidePanel } from './LoginSidePanel';

const TOP_LINK = { href: SIGNUP_ROUTE, label: 'New to Reclaim? Create an account' };
const LOG_IN_FOOTER = ['Reclaim Your Health', 'Member log in'] as const;
const RESET_FOOTER = ['Reclaim Your Health', 'Reset password'] as const;

// Route segments under (log-in) that belong to resetting a password (FP·01–06).
const RESET_SEGMENTS: readonly string[] = ['forgot-password', 'auth'];

/** Page frame for log in, the sign-in link and password reset. */
export function LoginShell({ children }: { children: ReactNode }) {
  const segment = useSelectedLayoutSegment();
  const isReset = segment !== null && RESET_SEGMENTS.includes(segment);

  return (
    <AuthFrame
      sidePanel={<LoginSidePanel />}
      topLink={TOP_LINK}
      footer={isReset ? RESET_FOOTER : LOG_IN_FOOTER}
    >
      {children}
    </AuthFrame>
  );
}
