'use client';

import { useSelectedLayoutSegments } from 'next/navigation';
import type { ReactNode } from 'react';

import { AuthFrame } from '@/components/ui/AuthFrame';

import { SIGNUP_ROUTE } from '../constants';
import { ClosingSidePanel } from './ClosingSidePanel';
import { LoginSidePanel } from './LoginSidePanel';

const TOP_LINK = { href: SIGNUP_ROUTE, label: 'New to Reclaim? Create an account' };
const LOG_IN_FOOTER = ['Reclaim Your Health', 'Member log in'] as const;
const RESET_FOOTER = ['Reclaim Your Health', 'Reset password'] as const;

// Routes under (log-in) that belong to resetting a password (FP·01–06). The sign-in link page
// (auth/sign-in-link) shares the `auth` segment but is part of logging in.
const RESET_PATHS: readonly string[] = ['forgot-password', 'auth/reset-password'];

/** DA·04, right after deleting the account. */
const CLOSING_SEGMENT = 'account-closing';

function isResetPath(segments: readonly string[]) {
  const path = segments.join('/');
  return RESET_PATHS.some((resetPath) => path === resetPath || path.startsWith(`${resetPath}/`));
}

/** Page frame for log in, the sign-in link, password reset and a closing account. */
export function LoginShell({ children }: { children: ReactNode }) {
  const segments = useSelectedLayoutSegments();
  const isReset = isResetPath(segments);
  const isClosing = segments[0] === CLOSING_SEGMENT;

  return (
    <AuthFrame
      sidePanel={isClosing ? <ClosingSidePanel /> : <LoginSidePanel />}
      topLink={TOP_LINK}
      footer={isReset ? RESET_FOOTER : LOG_IN_FOOTER}
    >
      {children}
    </AuthFrame>
  );
}
