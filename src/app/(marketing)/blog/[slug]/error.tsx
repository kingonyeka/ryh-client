'use client';

import { ARTICLE, BlogError } from '@/features/blog';

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <BlogError copy={ARTICLE.error} onRetry={retry} />;
}
