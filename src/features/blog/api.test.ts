import { api, ApiError } from '@/lib/api-client';

import {
  answerNewsletterLink,
  getAds,
  getPost,
  getPosts,
  getRelatedCourse,
  sendAdClick,
  sendAdImpression,
  sendFeedback,
  sendPostStat,
  subscribeNewsletter,
} from './api';
import { makeAd, makePost, makePostList } from './test-data';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);

describe('blog api', () => {
  beforeEach(() => mockApi.mockReset());

  it('reads a page of posts without a token, cached like the other marketing content', async () => {
    mockApi.mockResolvedValue(makePostList());

    await expect(getPosts({ category: 'Blood sugar', q: 'a1c', page: 2 })).resolves.toMatchObject({
      total: 3,
    });
    expect(mockApi).toHaveBeenCalledWith(
      '/blog/posts?category=Blood+sugar&q=a1c&limit=12&offset=12',
      { auth: false, next: { revalidate: 300 }, signal: expect.any(AbortSignal) },
    );
  });

  it('asks for the first page with no filters', async () => {
    mockApi.mockResolvedValue(makePostList({ posts: [] }));

    await getPosts({ tag: 'A1c' });
    expect(mockApi).toHaveBeenCalledWith(
      '/blog/posts?tag=A1c&limit=12&offset=0',
      expect.anything(),
    );
  });

  it('reads a post, and null when there is no such published post', async () => {
    mockApi.mockResolvedValueOnce(makePost());
    await expect(getPost('how-to-read-your-a1c-result')).resolves.toMatchObject({
      askChelsea: { prompt: 'Got your own A1c result?' },
    });
    expect(mockApi).toHaveBeenCalledWith(
      '/blog/posts/how-to-read-your-a1c-result',
      expect.anything(),
    );

    mockApi.mockRejectedValueOnce(
      new ApiError(404, { title: 'No such post', status: 404, code: 'post_not_found' }),
    );
    await expect(getPost('gone')).resolves.toBeNull();
  });

  it('lets other failures through, for the error page', async () => {
    mockApi.mockRejectedValue(new ApiError(503, { title: 'Unavailable', status: 503 }));

    await expect(getPost('sleeping-service')).rejects.toBeInstanceOf(ApiError);
  });

  it('counts views and chats, and sends "Was this helpful?"', async () => {
    mockApi.mockResolvedValue(undefined);

    await sendPostStat('how-to-read-your-a1c-result', 'view');
    expect(mockApi).toHaveBeenCalledWith('/blog/posts/how-to-read-your-a1c-result/stats', {
      method: 'POST',
      auth: false,
      body: { what: 'view' },
    });
    await sendFeedback('how-to-read-your-a1c-result', false);
    expect(mockApi).toHaveBeenLastCalledWith('/blog/posts/how-to-read-your-a1c-result/feedback', {
      method: 'POST',
      auth: false,
      body: { helpful: false },
    });
  });
});

/** GET /v1/courses/:slug, as the video service answers a visitor (no progress). */
const COURSE = {
  id: '37407a48-b06f-410a-a4ee-dbfaa1b22374',
  slug: 'blood-sugar-basics',
  title: 'Blood Sugar Basics',
  subtitle: 'What your numbers mean and the first habits that move them',
  kind: 'self_paced',
  tier: 'premium',
  thumbnailUrl: null,
  includedWithProgram: false,
  lessons: 12,
  minutes: 97,
  purchase: { kind: 'course', refId: 'blood-sugar-basics' },
  includes: { modules: 4, lessons: 12, minutes: 97, workbook: false, certificate: true },
  modules: [],
  access: { hasAccess: false, source: null },
  progress: null,
  certificate: null,
};

/** GET /v1/products: the commerce product that sells it. */
const PRODUCTS = {
  products: [
    {
      id: 'product-1',
      slug: 'blood-sugar-basics',
      kind: 'course',
      refId: 'blood-sugar-basics',
      name: 'Blood Sugar Basics',
      prices: [{ currency: 'USD', unitAmount: 9_700 }],
    },
  ],
};

describe('blog adverts and the related course', () => {
  beforeEach(() => mockApi.mockReset());

  it('reads a spot’s live ads for the post’s topic, without a token', async () => {
    mockApi.mockResolvedValue({ ads: [{ ...makeAd(), sponsored: true }] });

    await expect(getAds('blog_sidebar', 'Blood sugar')).resolves.toEqual([makeAd()]);
    expect(mockApi).toHaveBeenCalledWith('/blog/ads?placement=blog_sidebar&category=Blood+sugar', {
      auth: false,
      next: { revalidate: 300 },
      signal: expect.any(AbortSignal),
    });
  });

  it('shows no ads when they can’t be read, rather than breaking the page', async () => {
    mockApi.mockRejectedValue(new ApiError(503, { status: 503 }));

    await expect(getAds('blog_top')).resolves.toEqual([]);
    expect(mockApi).toHaveBeenCalledWith('/blog/ads?placement=blog_top', expect.anything());
  });

  it('reads the related course with its price', async () => {
    mockApi.mockImplementation(async (path) => (path === '/products' ? PRODUCTS : COURSE));

    await expect(getRelatedCourse('blood-sugar-basics')).resolves.toMatchObject({
      title: 'Blood Sugar Basics',
      lessons: 12,
      includes: { certificate: true },
      price: '$97',
    });
    expect(mockApi).toHaveBeenCalledWith('/courses/blood-sugar-basics', expect.anything());
  });

  it('still shows the course without a price when commerce can’t be read', async () => {
    mockApi.mockImplementation(async (path) => {
      if (path === '/products') throw new ApiError(503, { status: 503 });
      return COURSE;
    });

    await expect(getRelatedCourse('blood-sugar-basics')).resolves.toMatchObject({
      price: undefined,
    });
  });

  it('has no related course when the post names none, or it can’t be read', async () => {
    await expect(getRelatedCourse(null)).resolves.toBeNull();
    expect(mockApi).not.toHaveBeenCalled();

    mockApi.mockRejectedValue(new ApiError(404, { status: 404, code: 'course_not_found' }));
    await expect(getRelatedCourse('gone')).resolves.toBeNull();
  });

  it('counts views and clicks, never bothering the reader when that fails', async () => {
    mockApi.mockRejectedValue(new ApiError(429, { status: 429 }));

    await expect(sendAdImpression('ad-1')).resolves.toBeUndefined();
    expect(mockApi).toHaveBeenCalledWith('/blog/ads/ad-1/impression', {
      method: 'POST',
      auth: false,
    });
    await expect(sendAdClick('ad-1')).resolves.toBeUndefined();
    expect(mockApi).toHaveBeenLastCalledWith('/blog/ads/ad-1/click', {
      method: 'POST',
      auth: false,
      keepalive: true,
    });
  });
});

describe('newsletter', () => {
  beforeEach(() => mockApi.mockReset());

  it('signs up from the blog', async () => {
    mockApi.mockResolvedValue({ status: 'check_your_email' });

    await subscribeNewsletter('jane.test@example.com');
    expect(mockApi).toHaveBeenCalledWith('/newsletter/subscribe', {
      method: 'POST',
      auth: false,
      body: { email: 'jane.test@example.com', source: 'blog' },
    });
  });

  it('confirms or unsubscribes with the email’s token', async () => {
    mockApi.mockResolvedValue({ status: 'unsubscribed', email: 'jane.test@example.com' });

    await expect(answerNewsletterLink('unsubscribe', 'token-1234567890')).resolves.toEqual({
      status: 'unsubscribed',
      email: 'jane.test@example.com',
    });
    expect(mockApi).toHaveBeenCalledWith('/newsletter/unsubscribe', {
      method: 'POST',
      auth: false,
      body: { token: 'token-1234567890' },
    });
  });
});
