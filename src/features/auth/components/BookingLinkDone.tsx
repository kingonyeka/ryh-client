import Link from 'next/link';

import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowRightIcon, ShieldIcon } from '@/components/ui/icons';
import type { SessionUser } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';
import { maskPhone } from '@/lib/mask-phone';
import { cn } from '@/lib/utils';

import { BookingLinkCard } from './BookingLinkCard';

const DASHBOARD_HREF = '/home';
const SECURITY_HREF = '/profile/security';

/** 16c: signed in with a new password. */
export function BookingLinkDone({ user }: { user: SessionUser }) {
  const rows = [
    { label: 'Sign-in email', value: maskEmail(user.email), isGood: false },
    { label: 'Password', value: 'Set just now', isGood: true },
    { label: 'This device', value: 'Signed in for 30 days', isGood: false },
    ...(user.phone
      ? [
          {
            label: 'Phone',
            value: `${maskPhone(user.phone)}${user.phoneVerified ? ' · verified' : ''}`,
            isGood: user.phoneVerified,
          },
        ]
      : []),
  ];

  return (
    <BookingLinkCard
      icon={ShieldIcon}
      tone="green"
      title={`You're all set, ${user.firstName}`}
      description="Your password is saved. Next time, sign in with your email and password, or keep using secure email links."
      footnote="We'll email you if your password is ever changed."
    >
      <dl className="mt-7 rounded-lg border border-border px-5 py-2">
        {rows.map(({ label, value, isGood }) => (
          <div
            key={label}
            className="flex flex-col gap-1 py-3 md:flex-row md:items-center md:justify-between md:gap-4"
          >
            <dt className="text-body-compact text-muted">{label}</dt>
            <dd
              className={cn(
                'text-body-compact font-semibold',
                isGood ? 'text-success-800' : 'text-heading',
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
      <ButtonLink href={DASHBOARD_HREF} size="lg" isFullWidth className="mt-7">
        Go to my dashboard
        <ArrowRightIcon className="size-5" />
      </ButtonLink>
      <p className="mt-5 text-caption text-muted md:text-center">
        Change it any time in{' '}
        <Link href={SECURITY_HREF} className="underline">
          Profile › Security
        </Link>
      </p>
    </BookingLinkCard>
  );
}
