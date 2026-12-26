'use client';

import { BLOG_INDEX, BlogError } from '@/features/blog';

export default function Error({ retry }: { error: unknown; retry: () => void }) {
  return <BlogError copy={BLOG_INDEX.error} onRetry={retry} />;
}
