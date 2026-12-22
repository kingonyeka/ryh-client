import Link from 'next/link';

import { AlertTriangleIcon, ShieldIcon } from '@/components/ui/icons';

import { DECLINES_BEFORE_HELP } from '../decline-count';

const CONTACT_HREF = '/contact';
const LINK_CLASSES = 'font-bold text-heading underline';

type DeclinedNoticeProps = {
  /** "Choose another time" or "Choose another cohort", when there's something else to pick. */
  change?: { href: string; label: string };
  /** Declines of this order so far: from a few on, suggest the bank or the care team. */
  declines?: number;
};

/** 50: the bank said no. Nothing was charged; the time is still held. */
export function DeclinedNotice({ change, declines = 0 }: DeclinedNoticeProps) {
  const needsHelp = declines >= DECLINES_BEFORE_HELP;

  return (
    <div role="alert" className="flex gap-4 rounded-md border border-error-600 bg-error-50 p-4">
      <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-error-600 text-on-primary">
        <AlertTriangleIcon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-body-md font-bold text-heading">Your bank declined this payment</p>
        <p className="mt-1 text-body-compact text-foreground">
          {needsHelp
            ? `It's been declined ${declines} times. Your bank can tell you why: call the number on the back of your card, or try another card.`
            : 'This usually means a security hold or a spending limit. You can retry, or use another card or method.'}
        </p>
        <p className="mt-2 flex items-center gap-2 text-body-compact font-semibold text-success-800">
          <ShieldIcon className="size-4" />
          You were not charged
        </p>
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-body-compact">
          {change && (
            <Link href={change.href} className={LINK_CLASSES}>
              {change.label}
            </Link>
          )}
          <Link href={CONTACT_HREF} className={LINK_CLASSES}>
            {needsHelp ? 'Contact our care team' : 'Contact us'}
          </Link>
        </p>
      </div>
    </div>
  );
}
