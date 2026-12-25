import type { Metadata } from 'next';

import { NEWSLETTER_LINKS, NewsletterLinkPage } from '@/features/blog';

// A personal link from an email: kept out of search results.
export const metadata: Metadata = {
  title: NEWSLETTER_LINKS.unsubscribe.metaTitle,
  robots: { index: false, follow: false },
};

export default async function NewsletterUnsubscribeRoute({
  searchParams,
}: PageProps<'/newsletter/unsubscribe'>) {
  const { token } = await searchParams;
  return (
    <NewsletterLinkPage
      action="unsubscribe"
      token={typeof token === 'string' ? token.trim() : undefined}
    />
  );
}
