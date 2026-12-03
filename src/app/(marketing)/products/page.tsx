import type { Metadata } from 'next';

import { ComingSoon } from '@/features/landing';

export const metadata: Metadata = {
  title: 'Products',
  description: 'The supplements Dr. Dieter uses with patients, at the member price.',
};

// Placeholder so the header and footer links work until this page is built.
export default function ProductsPage() {
  return <ComingSoon title="Products" />;
}
