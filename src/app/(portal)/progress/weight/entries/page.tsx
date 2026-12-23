import type { Metadata } from 'next';

import { EntriesScreen } from '@/features/progress';

export const metadata: Metadata = { title: 'All weight entries' };

export default function WeightEntriesPage() {
  return <EntriesScreen />;
}
