import type { Metadata } from 'next';
import { Suspense } from 'react';

import { CalendarScreen } from '@/features/calendar';

export const metadata: Metadata = { title: 'My calendar' };

export default function CalendarPage() {
  return (
    // The view and the date are in the URL, read in the browser.
    <Suspense>
      <CalendarScreen />
    </Suspense>
  );
}
