import type { Metadata } from 'next';
import { Suspense } from 'react';

import { AssessmentDocument } from '@/features/reports';

export const metadata: Metadata = { title: 'Your assessment summary' };

export default function AssessmentDocumentPage() {
  return (
    // The document reads ?print from the address.
    <Suspense>
      <AssessmentDocument />
    </Suspense>
  );
}
