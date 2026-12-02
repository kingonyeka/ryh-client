import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { DesignSystemPreview, isPreviewEnabled } from '@/features/design-system';

export const metadata: Metadata = {
  title: 'Design system',
  robots: { index: false, follow: false },
};

// Development aid only: production builds answer 404.
export default function DesignSystemPage() {
  if (!isPreviewEnabled()) notFound();

  return <DesignSystemPreview />;
}
