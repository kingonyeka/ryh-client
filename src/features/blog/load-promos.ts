import { getAds, getRelatedCourse } from './api';
import { pickArticlePromos, showableAds } from './promos';

import type { Post } from './schemas';

/** What an article's side card and in-text promo show, read with the post on the server. */
export async function loadArticlePromos(post: Pick<Post, 'category' | 'relatedCourseSlug'>) {
  const [course, sidebarAds, inArticleAds] = await Promise.all([
    getRelatedCourse(post.relatedCourseSlug),
    getAds('blog_sidebar', post.category),
    getAds('in_article', post.category),
  ]);
  return pickArticlePromos({ course, sidebarAds, inArticleAds });
}

/** The index's partner ad (BL4·01's "Paid partner" card), for the topic picked, if any. */
export async function loadGridAd(category: string | undefined) {
  return showableAds(await getAds('blog_top', category))[0];
}
