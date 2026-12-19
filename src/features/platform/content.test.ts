import { api, ApiError } from '@/lib/api-client';

import { getFaqCategories, getPractice, getSitePage, getTestimonials } from './content';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);

describe('site content', () => {
  beforeEach(() => mockApi.mockReset());

  it('reads public content without a token, cached for 5 minutes, with a time limit', async () => {
    mockApi.mockResolvedValue({ name: 'Reclaim Your Health', email: 'hello@example.com' });

    await expect(getPractice()).resolves.toMatchObject({ email: 'hello@example.com' });
    expect(mockApi).toHaveBeenCalledWith('/platform/practice', {
      auth: false,
      next: { revalidate: 300 },
      signal: expect.any(AbortSignal),
    });
  });

  it('unwraps the lists', async () => {
    mockApi.mockResolvedValueOnce({ categories: [{ name: 'General', faqs: [] }] });
    mockApi.mockResolvedValueOnce({ testimonials: [] });

    await expect(getFaqCategories()).resolves.toEqual([{ name: 'General', faqs: [] }]);
    await expect(getTestimonials()).resolves.toEqual([]);
  });

  it('asks for a page by its slug', async () => {
    mockApi.mockResolvedValue({ slug: 'terms', title: 'Terms', body: 'Hi', version: 1 });

    await expect(getSitePage('terms')).resolves.toMatchObject({ title: 'Terms' });
    expect(mockApi).toHaveBeenCalledWith('/platform/pages/terms', expect.anything());
  });

  it('gives nothing, never an error, when the content cannot be had', async () => {
    mockApi.mockRejectedValueOnce(new ApiError(404, { code: 'page_not_found' }));
    await expect(getSitePage('privacy')).resolves.toBeNull();

    mockApi.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    await expect(getFaqCategories()).resolves.toBeNull();

    mockApi.mockResolvedValueOnce({ testimonials: 'none' });
    await expect(getTestimonials()).resolves.toBeNull();
  });
});
