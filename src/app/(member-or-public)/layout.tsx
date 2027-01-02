import type { ReactNode } from 'react';

import { MemberOrPublicShell } from '@/features/portal';

/**
 * The portal for members, the plain frame for everyone else: a certificate being checked
 * (CT·03–05), and a course with its free previews (BC·01–04).
 */
export default function MemberOrPublicLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <MemberOrPublicShell>{children}</MemberOrPublicShell>;
}
