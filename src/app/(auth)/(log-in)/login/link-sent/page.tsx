import type { Metadata } from 'next';

import { LinkSentStep } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Check your inbox',
};

// LI·04. Opened from /login only; without the in-memory email it sends the visitor back there.
export default function LinkSentPage() {
  return <LinkSentStep />;
}
