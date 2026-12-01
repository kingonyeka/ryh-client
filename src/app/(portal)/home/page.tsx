import type { Metadata } from 'next';

import { PortalHome } from '@/features/portal';

export const metadata: Metadata = {
  title: 'Home',
};

// Placeholder until the portal home flow (SU·08 dashboard) is built.
export default function PortalHomePage() {
  return <PortalHome />;
}
