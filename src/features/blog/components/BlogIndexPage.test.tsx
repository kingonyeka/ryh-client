import { screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';

import { renderWithClient } from '@/test/render';

import { makeAd, makePostList, makePostSummary } from '../test-data';

import { BlogIndexPage } from './BlogIndexPage';
import { BlogIndexSkeleton } from './BlogIndexSkeleton';

// next/form needs the app router; a plain GET form behaves the same here.
jest.mock('next/form', () => ({
  __esModule: true,
  default: ({ action, ...props }: ComponentProps<'form'> & { action: string }) => (
    <form action={action} {...props} />
  ),
}));

const FIRST_PAGE = { page: 1 };
const post = (slug: string, title = slug) => makePostSummary({ slug, title });

describe('BlogIndexPage', () => {
  it('opens with the promise, a search box and the topics with their counts', () => {
    renderWithClient(<BlogIndexPage list={makePostList()} filters={FIRST_PAGE} />);

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: 'Plain answers about blood sugar, food and energy.',
      }),
    ).toBeVisible();
    const search = screen.getByRole('search');
    expect(search).toHaveAttribute('action', '/blog');
    expect(within(search).getByRole('searchbox', { name: 'Search the journal' })).toHaveAttribute(
      'name',
      'q',
    );
    const topics = within(screen.getByRole('navigation', { name: 'Topics' }));
    expect(topics.getByRole('link', { name: 'All posts 3' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(topics.getByRole('link', { name: 'Blood sugar 2' })).toHaveAttribute(
      'href',
      '/blog?category=Blood+sugar',
    );
  });

  it('features a post with two beside it, and lists the rest without repeating them', () => {
    renderWithClient(
      <BlogIndexPage
        list={makePostList({
          total: 5,
          featured: post('featured', 'Why cravings hit after dinner'),
          startHere: [post('start', 'How to read your A1c result')],
          posts: [
            post('featured'),
            post('newest', 'Sleep and blood sugar'),
            post('start'),
            post('older', 'Older post'),
          ],
        })}
        filters={FIRST_PAGE}
      />,
    );

    const featured = within(screen.getByRole('region', { name: 'Featured' }));
    expect(featured.getByText('Featured', { selector: 'span' })).toBeVisible();
    expect(featured.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Why cravings hit after dinner',
      'How to read your A1c result',
      'Sleep and blood sugar',
    ]);
    expect(featured.getByRole('link', { name: 'Why cravings hit after dinner' })).toHaveAttribute(
      'href',
      '/blog/featured',
    );
    const latest = within(screen.getByRole('region', { name: 'Latest articles' }));
    expect(latest.getAllByRole('article')).toHaveLength(1);
    expect(latest.getByRole('link', { name: 'Older post' })).toBeVisible();
  });

  it('mixes in the Sunday read, the consultation band and a partner’s ad, as drawn', () => {
    const posts = Array.from({ length: 9 }, (_, index) => post(`post-${index + 1}`));
    renderWithClient(
      <BlogIndexPage
        list={makePostList({ total: 30, posts })}
        filters={{ page: 2 }}
        ad={makeAd({ placement: 'blog_top' })}
      />,
    );

    const latest = within(screen.getByRole('region', { name: 'Latest articles' }));
    const [before, after] = latest.getAllByRole('list');
    const firstRows = within(before as HTMLElement).getAllByRole('listitem');
    expect(firstRows).toHaveLength(6);
    expect(
      within(firstRows[5] as HTMLElement).getByRole('region', {
        name: 'One short, practical read every Sunday.',
      }),
    ).toBeVisible();

    const band = within(
      screen.getByRole('complementary', { name: 'Talk to a doctor about your numbers' }),
    );
    expect(band.getByRole('link', { name: 'Book a call' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    expect(band.getByText('$149 · 30 minutes')).toBeVisible();

    const laterRows = within(after as HTMLElement).getAllByRole('listitem');
    const ad = within(within(laterRows[2] as HTMLElement).getByRole('complementary'));
    expect(ad.getByText('Paid partner')).toBeVisible();
    expect(ad.getByRole('heading', { name: 'Fresh salads, delivered' })).toBeVisible();
    expect(ad.getByRole('img', { name: 'Green Bowl salads, delivered' })).toBeVisible();
    const link = ad.getByRole('link', { name: 'Learn more (opens in a new tab)' });
    expect(link).toHaveAttribute('href', 'https://greenbowl.example/');
    expect(link).toHaveAttribute('target', '_blank');
    expect(link).toHaveAttribute('rel', 'sponsored noopener noreferrer');
  });

  it('shows what was searched for, with the count and no top band', () => {
    renderWithClient(
      <BlogIndexPage
        list={makePostList({ total: 1, posts: [post('a1c', 'How to read your A1c result')] })}
        filters={{ q: 'a1c', page: 1 }}
      />,
    );

    expect(screen.queryByRole('region', { name: 'Featured' })).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'Results for “a1c”' })).toBeVisible();
    expect(screen.getByText('1 post')).toBeVisible();
    expect(screen.getByRole('searchbox')).toHaveValue('a1c');
  });

  it('names the topic or tag being shown', () => {
    const { rerender } = renderWithClient(
      <BlogIndexPage list={makePostList()} filters={{ category: 'Food', page: 1 }} />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Food' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Food 1' })).toHaveAttribute('aria-current', 'page');

    rerender(<BlogIndexPage list={makePostList()} filters={{ tag: 'A1c', page: 1 }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Posts tagged “A1c”' })).toBeVisible();
  });

  it('pages through the posts, keeping the filters', () => {
    renderWithClient(
      <BlogIndexPage
        list={makePostList({ total: 30, posts: [post('a')] })}
        filters={{ category: 'Food', page: 2 }}
      />,
    );

    const pages = within(screen.getByRole('navigation', { name: 'Journal pages' }));
    expect(pages.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    expect(pages.getByRole('link', { name: 'Page 3' })).toHaveAttribute(
      'href',
      '/blog?category=Food&page=3',
    );
    expect(pages.getByRole('link', { name: 'Page 1' })).toHaveAttribute(
      'href',
      '/blog?category=Food',
    );
  });

  it('says when nothing matches, with a way back to everything', () => {
    renderWithClient(
      <BlogIndexPage
        list={makePostList({ total: 0, posts: [] })}
        filters={{ q: 'zzz', page: 1 }}
      />,
    );

    expect(screen.getByText('No posts match')).toHaveAttribute('role', 'status');
    expect(screen.getByRole('link', { name: 'Clear filters' })).toHaveAttribute('href', '/blog');
  });

  it('says when there are no posts yet', () => {
    renderWithClient(
      <BlogIndexPage
        list={makePostList({ total: 0, categoryCounts: [], posts: [] })}
        filters={FIRST_PAGE}
      />,
    );

    expect(screen.getByText('No posts yet')).toHaveAttribute('role', 'status');
    expect(screen.queryByRole('link', { name: 'Clear filters' })).not.toBeInTheDocument();
  });

  it('treats a page past the last one like a search with no results', () => {
    renderWithClient(<BlogIndexPage list={makePostList({ posts: [] })} filters={{ page: 9 }} />);

    expect(screen.getByText('No posts match')).toHaveAttribute('role', 'status');
  });

  it('leaves out the grid when the top band shows every post', () => {
    renderWithClient(<BlogIndexPage list={makePostList()} filters={FIRST_PAGE} />);

    expect(screen.queryByRole('region', { name: 'Latest articles' })).not.toBeInTheDocument();
  });

  it('shows covers the app can load, and the topic panel otherwise', () => {
    const cover = 'https://res.cloudinary.com/reclaim/image/upload/a1c.jpg';
    const { container } = renderWithClient(
      <BlogIndexPage
        list={makePostList({
          total: 4,
          posts: [
            post('a'),
            post('b'),
            post('c'),
            makePostSummary({ slug: 'd', coverImageUrl: cover }),
          ],
        })}
        filters={FIRST_PAGE}
      />,
    );

    expect(container.querySelector('img[src*="a1c.jpg"]')).toBeInTheDocument();
    expect(screen.getAllByText('Blood sugar', { selector: 'span' }).length).toBeGreaterThan(0);
  });
});

describe('BlogIndexSkeleton', () => {
  it('keeps the hero and announces the rest as loading', () => {
    renderWithClient(<BlogIndexSkeleton />);

    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.getByRole('status', { name: 'Loading the journal' })).toBeInTheDocument();
  });
});
