import type { Metadata } from 'next';

import { LearnScreen } from '@/features/learning';

export const metadata: Metadata = { title: 'Learn' };

export default function LearnPage() {
  return <LearnScreen />;
}
