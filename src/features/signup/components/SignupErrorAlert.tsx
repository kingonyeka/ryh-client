import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { cn } from '@/lib/utils';

import { AUTH_LINKS, SIGNUP_ROUTES } from '../constants';
import { describeSignupError } from '../signup-errors';

const ACTION_LINKS = {
  login: { href: AUTH_LINKS.login, label: 'Log in instead' },
  restart: { href: SIGNUP_ROUTES.details, label: 'Start again' },
} as const;

type SignupErrorAlertProps = {
  error: unknown;
  className?: string;
};

/** SU·03-style error box for a failed sign-up call, with a next step when there is one. */
export function SignupErrorAlert({ error, className }: SignupErrorAlertProps) {
  const { title, body, action } = describeSignupError(error);
  const link = action ? ACTION_LINKS[action] : undefined;

  return (
    <Alert tone="error" title={title} className={className}>
      {(body || link) && (
        <>
          {body}
          {link && (
            <Link
              href={link.href}
              className={cn(
                'rounded-sm font-bold text-ink-600 underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500',
                body && 'ml-1',
              )}
            >
              {link.label}
            </Link>
          )}
        </>
      )}
    </Alert>
  );
}
