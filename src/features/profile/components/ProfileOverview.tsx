'use client';

import { useAccount } from '@/hooks/useAccount';

import { PersonalDetailsForm } from './PersonalDetailsForm';
import { ProfileSummaryCard } from './ProfileSummaryCard';

/** P2·45 Profile tab. ProfileLayout only shows it once the account has loaded. */
export function ProfileOverview() {
  const { data: account } = useAccount();
  if (!account) return null;

  return (
    <div className="flex flex-col gap-6">
      <ProfileSummaryCard account={account} />
      <PersonalDetailsForm account={account} />
    </div>
  );
}
