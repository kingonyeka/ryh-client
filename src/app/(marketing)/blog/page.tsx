import type { Metadata } from 'next';

import {
  BLOG_HERO,
  BLOG_INDEX,
  BlogIndexPage,
  filtersFrom,
  getPosts,
  loadGridAd,
} from '@/features/blog';

export const metadata: Metadata = {
  title: BLOG_INDEX.metaTitle,
  description: BLOG_HERO.intro,
};

export default async function BlogRoute({ searchParams }: PageProps<'/blog'>) {
  const filters = filtersFrom(await searchParams);
  const [list, ad] = await Promise.all([getPosts(filters), loadGridAd(filters.category)]);
  return <BlogIndexPage list={list} filters={filters} ad={ad} />;
}
