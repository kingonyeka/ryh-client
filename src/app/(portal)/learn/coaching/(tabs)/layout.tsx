import type { ReactNode } from 'react';

import { CoachingFrame } from '@/features/coaching';

/** Learn's coaching place: the Learn header, and the program's card with its tabs. */
export default function CoachingLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <CoachingFrame>{children}</CoachingFrame>;
}
