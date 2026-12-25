import type { Cohort } from '@/features/landing';

import { outlineArticle } from '../article-outline';

import type { InlinePromo, SidePromo } from '../promos';
import type { Post } from '../schemas';

import { ArticleBody, type BodyInsert } from './ArticleBody';
import { ArticleHeader } from './ArticleHeader';
import { ArticleOutline } from './ArticleOutline';
import { InlinePromoCard, SidePromoCard } from './ArticlePromos';
import { AuthorCard } from './AuthorCard';
import { HelpfulPrompt } from './HelpfulPrompt';
import { PostCover } from './PostCover';
import { PostViewStat } from './PostViewStat';
import { ReadingProgress } from './ReadingProgress';
import { RelatedPosts } from './RelatedPosts';
import { ShareButtons } from './ShareButtons';
import { TagList } from './TagList';

const BODY_ID = 'article-body';

/**
 * The article's columns at 1440: "On this page" 220, the text 624, the side column 260, 48 apart
 * (BL4·02). Narrower desktops shrink the side columns first.
 */
export const ARTICLE_COLUMNS =
  'lg:grid-cols-[minmax(10rem,13.75rem)_minmax(0,39rem)_minmax(12rem,16.25rem)] lg:justify-between lg:gap-12';

/** BL4·02: the promo in the text follows the second section. */
const INLINE_PROMO_AFTER = 2;
/** M·BL4·02: without a side column, the side card follows the first section. */
const SIDE_PROMO_AFTER = 1;

type ArticlePageProps = {
  post: Post;
  promos: { side: SidePromo; inline: InlinePromo };
  /** The 12-week program's next start, for its promo. */
  cohort: Cohort;
};

/**
 * BL4·02/03 and M·BL4·02, a post. A document column (75rem at most) on the page margin. Phones and
 * tablets drop "On this page", move the side card into the text and put Share under the article.
 */
export function ArticlePage({ post, promos, cohort }: ArticlePageProps) {
  const outline = outlineArticle(post.body);
  const inserts: BodyInsert[] = [
    {
      afterSection: SIDE_PROMO_AFTER,
      key: 'side-promo',
      node: (
        <div className="lg:hidden">
          <SidePromoCard promo={promos.side} cohort={cohort} />
        </div>
      ),
    },
    ...(promos.inline
      ? [
          {
            afterSection: INLINE_PROMO_AFTER,
            key: 'inline-promo',
            node: <InlinePromoCard promo={promos.inline} />,
          },
        ]
      : []),
  ];

  return (
    <main className="flex-1 bg-background">
      <ReadingProgress bodyId={BODY_ID} />
      <PostViewStat slug={post.slug} />
      <article className="mx-auto max-w-300 px-6 pt-8 pb-16 md:px-10 lg:box-content lg:px-page lg:pt-12 lg:pb-18">
        <ArticleHeader post={post} />
        <PostCover
          url={post.coverImageUrl}
          category={post.category}
          sizes="(min-width: 75rem) 75rem, 100vw"
          className="mt-8 aspect-3/2 md:aspect-30/13"
          isPriority
        />
        <div className={`mt-10 grid gap-10 lg:mt-14 ${ARTICLE_COLUMNS}`}>
          <div className="hidden lg:block">
            {outline.sections.length > 0 && (
              <ArticleOutline
                sections={outline.sections}
                bodyId={BODY_ID}
                readMinutes={post.readMinutes}
                className="sticky top-28"
              />
            )}
          </div>
          <div className="mx-auto w-full max-w-156 lg:max-w-none">
            <ArticleBody post={post} outline={outline} id={BODY_ID} inserts={inserts} />
            <HelpfulPrompt slug={post.slug} className="mt-6" />
            <TagList tags={post.tags} className="mt-5" />
            {post.author && <AuthorCard author={post.author} className="mt-5" />}
            <ShareButtons title={post.title} className="mt-8 lg:hidden" />
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-28 flex flex-col gap-4">
              <ShareButtons title={post.title} />
              <SidePromoCard promo={promos.side} cohort={cohort} />
            </div>
          </div>
        </div>
      </article>
      <RelatedPosts category={post.category} posts={post.related} />
    </main>
  );
}
