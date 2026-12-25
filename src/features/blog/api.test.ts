import { api, ApiError } from '@/lib/api-client';

import { getPost, getPosts, sendFeedback, sendPostStat } from './api';
import { makePost, makePostList } from './test-data';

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
