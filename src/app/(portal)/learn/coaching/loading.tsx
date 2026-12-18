import { TabSkeleton } from '@/features/coaching';

// Inside the coaching layout: the Learn header and the program's card stay while a tab loads.
export default function Loading() {
  return <TabSkeleton />;
}
