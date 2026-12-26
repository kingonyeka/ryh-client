import type { Metadata } from 'next';

import { NEWSLETTER_LINKS, NewsletterLinkPage } from '@/features/blog';

// A personal link from an email: kept out of search results.
export const metadata: Metadata = {
  title: NEWSLETTER_LINKS.confirm.metaTitle,
  robots: { index: false, follow: false },
};

export default async function NewsletterConfirmRoute({
  searchParams,
}: PageProps<'/newsletter/confirm'>) {
  const { token } = await searchParams;
  return (
    <NewsletterLinkPage
      action="confirm"
      token={typeof token === 'string' ? token.trim() : undefined}
    />
  );
}
