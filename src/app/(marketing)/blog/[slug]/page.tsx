import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ArticlePage, coverSrc, getPost, loadArticlePromos } from '@/features/blog';
import { getNextCohort } from '@/features/landing';

export async function generateMetadata({ params }: PageProps<'/blog/[slug]'>): Promise<Metadata> {
  const post = await getPost((await params).slug);
  if (!post) return {};
  const cover = coverSrc(post.coverImageUrl);
  return {
    title: post.seo.title,
    description: post.seo.description ?? undefined,
    openGraph: {
      type: 'article',
      title: post.seo.title,
      description: post.seo.description ?? undefined,
      publishedTime: post.publishedAt,
      ...(cover && { images: [cover] }),
    },
  };
}

export default async function BlogPostRoute({ params }: PageProps<'/blog/[slug]'>) {
  const post = await getPost((await params).slug);
  if (!post) notFound();
  const promos = await loadArticlePromos(post);
  return <ArticlePage post={post} promos={promos} cohort={getNextCohort(new Date())} />;
}
