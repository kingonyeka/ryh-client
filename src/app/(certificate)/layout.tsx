import type { ReactNode } from 'react';

import { MemberOrPublicShell } from '@/features/portal';

/** CT·03–05: the portal for members, the plain frame for anyone checking a certificate. */
export default function CertificateLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <MemberOrPublicShell>{children}</MemberOrPublicShell>;
}
