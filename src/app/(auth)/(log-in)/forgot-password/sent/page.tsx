import type { Metadata } from 'next';

import { ResetLinkSentStep } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Check your inbox',
};

// FP·02. Opened from /forgot-password only; without the in-memory email it goes back there.
export default function ResetLinkSentPage() {
  return <ResetLinkSentStep />;
}
