import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ChelseaWidget } from '@/features/chelsea';
import { useAccount } from '@/hooks/useAccount';
import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { makePost } from '../test-data';

import { ArticleNotFound } from './ArticleNotFound';
import { ArticlePage } from './ArticlePage';
import { ArticleSkeleton } from './ArticleSkeleton';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: () => '/blog/how-to-read-your-a1c-result',
}));
jest.mock('@/hooks/useAccount', () => ({ useAccount: jest.fn() }));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const SLUG = 'how-to-read-your-a1c-result';

function posted(path: string) {
  return mockApi.mock.calls.filter(
    ([callPath, options]) => callPath === path && options?.method === 'POST',
  );
}

describe('ArticlePage', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest
      .mocked(useAccount)
      .mockReturnValue({ data: null } as unknown as ReturnType<typeof useAccount>);
    mockApi.mockResolvedValue(undefined);
  });

  it('shows the breadcrumb, title, byline and the post in its blocks', () => {
    renderWithClient(<ArticlePage post={makePost()} />);

    const crumbs = within(screen.getByRole('navigation', { name: 'Breadcrumb' }));
    expect(crumbs.getByRole('link', { name: 'Blog' })).toHaveAttribute('href', '/blog');
    expect(crumbs.getByRole('link', { name: 'Blood sugar' })).toHaveAttribute(
      'href',
      '/blog?category=Blood+sugar',
    );
    expect(
      screen.getByRole('heading', { level: 1, name: 'How to read your A1c result' }),
    ).toBeVisible();
    expect(screen.getByText('Reviewed 14 Dec 2026')).toBeVisible();
    expect(screen.getByText(/8 min read/)).toBeVisible();

    const takeaways = within(screen.getByRole('region', { name: 'Key takeaways' }));
    expect(takeaways.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByRole('heading', { level: 2, name: 'What A1c measures' })).toHaveAttribute(
      'id',
      'what-a1c-measures',
    );
    expect(screen.getByRole('heading', { level: 3, name: 'Before your visit' })).toBeVisible();
    expect(screen.getByRole('cell', { name: 'Normal range' })).toBeVisible();
    expect(screen.getByRole('columnheader', { name: 'A1c' })).toBeInTheDocument();
    expect(screen.getByText('“Don’t chase one number.”')).toBeVisible();
    expect(screen.getByText('Dr. Dieter Wefuan', { selector: 'figcaption' })).toBeVisible();
    expect(screen.getByText('Bring your results')).toBeVisible();
  });

  it('lists the sections in "On this page", linking to each', () => {
    renderWithClient(<ArticlePage post={makePost()} />);

    const outline = within(screen.getByRole('navigation', { name: 'On this page' }));
    expect(outline.getAllByRole('link').map((link) => link.getAttribute('href'))).toEqual([
      '#key-takeaways',
      '#what-a1c-measures',
      '#what-the-numbers-mean',
      '#questions-for-your-doctor',
    ]);
  });

  it('counts the view once', async () => {
    renderWithClient(<ArticlePage post={makePost()} />);

    await waitFor(() => expect(posted(`/blog/posts/${SLUG}/stats`)).toHaveLength(1));
    expect(posted(`/blog/posts/${SLUG}/stats`)[0]?.[1]).toMatchObject({
      auth: false,
      body: { what: 'view' },
    });
  });

  it('opens Chelsea with the post’s own questions, and counts the chat', async () => {
    const user = userEvent.setup();
    renderWithClient(
      <>
        <ArticlePage post={makePost()} />
        <ChelseaWidget audience="visitor" />
      </>,
    );

    const box = within(screen.getByRole('complementary', { name: 'Ask Chelsea' }));
    expect(box.getByText('Got your own A1c result?')).toBeVisible();
    await user.click(box.getByRole('button', { name: 'Ask Chelsea' }));

    const about = await screen.findByRole('region', { name: 'About this post' });
    expect(within(about).getByRole('button', { name: 'What is a normal A1c?' })).toBeVisible();
    expect(
      posted(`/blog/posts/${SLUG}/stats`).some(([, options]) => {
        const body = options?.body as { what?: string } | undefined;
        return body?.what === 'chat';
      }),
    ).toBe(true);
  });

  it('leaves out the Ask Chelsea box when the post has it switched off', () => {
    renderWithClient(<ArticlePage post={makePost({ askChelsea: null })} />);

    expect(screen.queryByRole('complementary', { name: 'Ask Chelsea' })).not.toBeInTheDocument();
  });

  it('sends "Was this helpful?" and thanks the reader', async () => {
    const user = userEvent.setup();
    renderWithClient(<ArticlePage post={makePost()} />);

    await user.click(screen.getByRole('button', { name: 'Not really' }));

    expect(await screen.findByText('Thanks for telling us.')).toBeVisible();
    expect(posted(`/blog/posts/${SLUG}/feedback`)[0]?.[1]).toMatchObject({
      body: { helpful: false },
    });
  });

  it('says when the answer couldn’t be sent, so it can be tried again', async () => {
    const user = userEvent.setup();
    mockApi.mockImplementation(async (path) => {
      if (path.endsWith('/feedback')) throw new ApiError(429, { code: 'rate_limited' });
      return undefined;
    });
    renderWithClient(<ArticlePage post={makePost()} />);

    await user.click(screen.getByRole('button', { name: 'Yes' }));

    expect(await screen.findByText('We couldn’t send that. Please try again.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Yes' })).toBeEnabled();
  });

  it('ends with the tags, the author and more posts on the topic', () => {
    renderWithClient(<ArticlePage post={makePost()} />);

    const tags = within(screen.getByRole('list', { name: 'Tags' }));
    expect(tags.getByRole('link', { name: 'Lab results' })).toHaveAttribute(
      'href',
      '/blog?tag=Lab+results',
    );
    expect(screen.getByRole('region', { name: 'Written by Dr. Dieter Wefuan' })).toHaveTextContent(
      'Physician and founder of Reclaim Your Health.',
    );
    const more = within(screen.getByRole('region', { name: 'More on blood sugar' }));
    expect(more.getByRole('link', { name: 'See all posts' })).toHaveAttribute(
      'href',
      '/blog?category=Blood+sugar',
    );
    expect(more.getByRole('link', { name: 'Insulin resistance, in plain words' })).toHaveAttribute(
      'href',
      '/blog/insulin-resistance-in-plain-words',
    );
  });

  it('copes with a post that has no author, tags, subtitle or related posts', () => {
    renderWithClient(
      <ArticlePage
        post={makePost({
          author: null,
          authorName: null,
          subtitle: null,
          tags: [],
          related: [],
          reviewedAt: null,
          body: 'Just a short note.',
        })}
      />,
    );

    expect(screen.getByText('10 Dec 2026')).toBeVisible();
    expect(screen.queryByRole('list', { name: 'Tags' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Written by/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /More on/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'On this page' })).not.toBeInTheDocument();
  });
});

describe('ArticleSkeleton and ArticleNotFound', () => {
  it('announces the post loading', () => {
    renderWithClient(<ArticleSkeleton />);

    expect(screen.getByRole('status', { name: 'Loading the post' })).toBeInTheDocument();
  });

  it('leads back to the journal when the post isn’t there', () => {
    renderWithClient(<ArticleNotFound />);

    expect(screen.getByRole('heading', { level: 1, name: 'This post isn’t here' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to the journal' })).toHaveAttribute(
      'href',
      '/blog',
    );
  });
});
