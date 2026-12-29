import type { Metadata } from 'next';
import { Suspense } from 'react';

import { NotesPageSkeleton, NotesScreen } from '@/features/notes';

export const metadata: Metadata = { title: 'My notes' };

export default function NotesPage() {
  return (
    // The tab and the open note are in the address, read in the browser.
    <Suspense fallback={<NotesPageSkeleton />}>
      <NotesScreen />
    </Suspense>
  );
}
