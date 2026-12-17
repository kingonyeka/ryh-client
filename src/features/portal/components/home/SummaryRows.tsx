'use client';

import type { ComponentType, ReactNode } from 'react';

import { Badge } from '@/components/ui/Badge';
import { ClipboardPulseIcon, MessageIcon, WalletIcon, type IconProps } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useLatestAssessment } from '@/features/assessment';
import { formatPrice } from '@/features/checkout';
import { useInbox } from '@/features/messages';
import { useBillingHistory } from '@/features/profile';
import { formatDay } from '@/lib/dates';

import { PORTAL_ACTIONS } from '../../constants';
import { PortalAction } from './PortalAction';

const BOX_CLASSES =
  'mt-6 divide-y divide-border rounded-lg border border-border bg-background empty:hidden';
const ROW_CLASSES = 'flex min-h-20 items-center gap-4 px-5 py-4 md:px-6';
const ROW_COUNT = 3;
const VIEW_CLASSES = 'h-10 px-5';

type SummaryRowProps = {
  icon: ComponentType<IconProps>;
  title: string;
  detail: string;
  children?: ReactNode;
};

function SummaryRow({ icon: Icon, title, detail, children }: SummaryRowProps) {
  return (
    <li className={ROW_CLASSES}>
      <span
        aria-hidden="true"
        // Dropped on the narrowest phones, where the text needs the room.
        className="hidden size-10 shrink-0 items-center justify-center rounded-lg bg-surface text-heading min-[22rem]:flex"
      >
        <Icon />
      </span>
      <div className="min-w-0 flex-1">
        <h3 className="text-body-lg font-semibold text-heading">{title}</h3>
        <p className="line-clamp-2 text-body text-muted">{detail}</p>
      </div>
      {children}
    </li>
  );
}

/**
 * The rows at the bottom of Home: the assessment profile, purchases and messages. One the member
 * doesn't have (or that can't load) is left out.
 */
export function SummaryRows() {
  const assessment = useLatestAssessment();
  const billing = useBillingHistory();
  const inbox = useInbox();

  if (assessment.isPending || billing.isPending || inbox.isPending) {
    return (
      <SkeletonGroup label="Loading your summary" className={BOX_CLASSES}>
        {Array.from({ length: ROW_COUNT }, (_, index) => (
          <div key={index} className={ROW_CLASSES}>
            <Skeleton className="size-10 shrink-0 rounded-lg" />
            <div className="flex-1">
              <Skeleton className="h-5 w-44 max-w-full rounded-sm" />
              <Skeleton className="mt-2 h-4 w-64 max-w-full rounded-sm" />
            </div>
            <Skeleton className="h-10 w-19" />
          </div>
        ))}
      </SkeletonGroup>
    );
  }

  const latest = assessment.data;
  const payment = billing.data?.[0];
  const conversation = inbox.data?.conversations[0];
  const unread = inbox.data?.unread ?? 0;
  if (!latest && !payment && !conversation) return null;

  return (
    <section aria-label="Your records">
      <ul className={BOX_CLASSES}>
        {latest && (
          <SummaryRow
            icon={ClipboardPulseIcon}
            title="Your assessment profile"
            detail={[
              `${latest.profile.level.label} pattern`,
              `${latest.profile.score} of ${latest.profile.maxScore}`,
              ...(latest.assessment.submittedAt ? [formatDay(latest.assessment.submittedAt)] : []),
            ].join(' · ')}
          >
            <PortalAction
              href={PORTAL_ACTIONS.assessmentReport}
              variant="secondary"
              className={VIEW_CLASSES}
            >
              View<span className="sr-only"> your assessment profile</span>
            </PortalAction>
          </SummaryRow>
        )}
        {payment && (
          <SummaryRow
            icon={WalletIcon}
            title="Purchases & receipts"
            detail={`${payment.title} · ${formatPrice(payment.amount, payment.currency)} · ${payment.status} ${formatDay(payment.paidAt)}`}
          >
            <PortalAction
              href={PORTAL_ACTIONS.payments}
              variant="secondary"
              className={VIEW_CLASSES}
            >
              View<span className="sr-only"> your purchases and receipts</span>
            </PortalAction>
          </SummaryRow>
        )}
        {conversation && (
          <SummaryRow
            icon={MessageIcon}
            title="Messages"
            detail={conversation.lastMessagePreview ?? "Your conversation with Dr. Dieter's team"}
          >
            {unread > 0 && (
              <Badge tone="accent" className="px-3 py-1 font-semibold">
                {unread} new
              </Badge>
            )}
            <PortalAction
              href={PORTAL_ACTIONS.messages}
              variant="secondary"
              className={VIEW_CLASSES}
            >
              View<span className="sr-only"> your messages</span>
            </PortalAction>
          </SummaryRow>
        )}
      </ul>
    </section>
  );
}
