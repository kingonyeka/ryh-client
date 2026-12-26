import type { PostList, PostSummary } from './schemas';

/** Posts beside the featured one (BL4·01). */
const SIDE_POSTS = 2;

export type TopBand = { featured: PostSummary; side: PostSummary[] };

/**
 * BL4·01's top band: the featured post (else the newest), then the team's first "Start here"
 * posts beside it, topped up with the newest (user, 2026-12-25). Null when there's nothing to show.
 */
export function pickTopBand({ featured, startHere, posts }: PostList): TopBand | null {
  const lead = featured ?? posts[0];
  if (!lead) return null;
  const side: PostSummary[] = [];
  for (const post of [...startHere, ...posts]) {
    if (side.length === SIDE_POSTS) break;
    if (post.slug !== lead.slug && !side.some((chosen) => chosen.slug === post.slug)) {
      side.push(post);
    }
  }
  return { featured: lead, side };
}

/** The grid's posts, without those already in the top band. */
export function withoutTopBand(posts: readonly PostSummary[], band: TopBand | null) {
  if (!band) return [...posts];
  const shown = new Set([band.featured.slug, ...band.side.map((post) => post.slug)]);
  return posts.filter((post) => !shown.has(post.slug));
}
