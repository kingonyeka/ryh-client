import type { Metadata } from 'next';
import { Suspense } from 'react';

import { MessagesScreen } from '@/features/messages';

export const metadata: Metadata = { title: 'Messages' };

export default function MessagesPage() {
  return (
    // The screen reads the open conversation and "New message" from the address.
    <Suspense>
      <MessagesScreen />
    </Suspense>
  );
}
