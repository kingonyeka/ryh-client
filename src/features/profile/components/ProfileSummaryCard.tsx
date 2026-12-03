import { Avatar } from '@/components/ui/Avatar';
import type { Account } from '@/lib/auth';

import { ChangePhoto } from './ChangePhoto';

const AVATAR_SIZE = '72px';

/** "Nov 2026": the month the account was created, in the member's own time zone. */
function formatMemberSince(createdAt: string, timeZone: string | null) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    year: 'numeric',
    timeZone: timeZone ?? undefined,
  }).format(new Date(createdAt));
}

/** P2·45 summary: photo, name and how long they've been a patient, with Change photo. */
export function ProfileSummaryCard({ account }: { account: Account }) {
  return (
    <section
      aria-label="Your profile"
      className="flex flex-col items-start gap-5 rounded-lg bg-navy-200 px-4 py-5 md:flex-row md:items-center md:px-6"
    >
      <Avatar
        fullName={account.fullName}
        src={account.avatarUrl}
        sizes={AVATAR_SIZE}
        className="size-18 border-4 border-background text-h3"
      />
      <div className="min-w-0">
        <p className="text-h1-mobile font-bold text-heading">{account.fullName}</p>
        {/* TODO(api): add the programme name ("· Metabolic Reset Fit Consultation") once /me has it. */}
        <p className="text-body text-muted">
          Patient since {formatMemberSince(account.createdAt, account.timeZone)}
        </p>
      </div>
      <ChangePhoto account={account} />
    </section>
  );
}
