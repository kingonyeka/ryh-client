import { render, screen, within } from '@testing-library/react';
import type { ComponentProps } from 'react';

import { makePostList, makePostSummary } from '../test-data';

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
    render(<BlogIndexPage list={makePostList()} filters={FIRST_PAGE} />);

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
    render(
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

  it('shows what was searched for, with the count and no top band', () => {
    render(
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
    const { rerender } = render(
      <BlogIndexPage list={makePostList()} filters={{ category: 'Food', page: 1 }} />,
    );
    expect(screen.getByRole('heading', { level: 2, name: 'Food' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Food 1' })).toHaveAttribute('aria-current', 'page');

    rerender(<BlogIndexPage list={makePostList()} filters={{ tag: 'A1c', page: 1 }} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Posts tagged “A1c”' })).toBeVisible();
  });

  it('pages through the posts, keeping the filters', () => {
    render(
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
    render(
      <BlogIndexPage
        list={makePostList({ total: 0, posts: [] })}
        filters={{ q: 'zzz', page: 1 }}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('No posts match');
    expect(screen.getByRole('link', { name: 'Clear filters' })).toHaveAttribute('href', '/blog');
  });

  it('says when there are no posts yet', () => {
    render(
      <BlogIndexPage
        list={makePostList({ total: 0, categoryCounts: [], posts: [] })}
        filters={FIRST_PAGE}
      />,
    );

    expect(screen.getByRole('status')).toHaveTextContent('No posts yet');
    expect(screen.queryByRole('link', { name: 'Clear filters' })).not.toBeInTheDocument();
  });

  it('treats a page past the last one like a search with no results', () => {
    render(<BlogIndexPage list={makePostList({ posts: [] })} filters={{ page: 9 }} />);

    expect(screen.getByRole('status')).toHaveTextContent('No posts match');
  });

  it('leaves out the grid when the top band shows every post', () => {
    render(<BlogIndexPage list={makePostList()} filters={FIRST_PAGE} />);

    expect(screen.queryByRole('region', { name: 'Latest articles' })).not.toBeInTheDocument();
  });

  it('shows covers the app can load, and the topic panel otherwise', () => {
    const cover = 'https://res.cloudinary.com/reclaim/image/upload/a1c.jpg';
    const { container } = render(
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
    render(<BlogIndexSkeleton />);

    expect(screen.getByRole('heading', { level: 1 })).toBeVisible();
    expect(screen.getByRole('status', { name: 'Loading the journal' })).toBeInTheDocument();
  });
});
