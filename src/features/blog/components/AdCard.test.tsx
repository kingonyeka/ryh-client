import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { makeAd } from '../test-data';

import { AdCard } from './AdCard';

jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const AD = makeAd();

type Watcher = { callback: IntersectionObserverCallback; disconnect: jest.Mock };
let watchers: Watcher[] = [];

/** jsdom has no layout: the test says when the ad is on screen. */
class FakeIntersectionObserver {
  readonly disconnect = jest.fn();
  constructor(callback: IntersectionObserverCallback) {
    watchers.push({ callback, disconnect: this.disconnect });
  }
  observe() {}
}

function scrollIntoView(isIntersecting: boolean) {
  for (const { callback } of watchers) {
    callback(
      [{ isIntersecting } as IntersectionObserverEntry],
      {} as unknown as IntersectionObserver,
    );
  }
}

const impressions = () =>
  mockApi.mock.calls.filter(([path]) => path === `/blog/ads/${AD.id}/impression`);

describe('AdCard', () => {
  beforeEach(() => {
    mockApi.mockReset();
    mockApi.mockResolvedValue(undefined);
    watchers = [];
    window.IntersectionObserver =
      FakeIntersectionObserver as unknown as typeof window.IntersectionObserver;
  });

  it('counts one view, the first time it’s half on screen', () => {
    renderWithClient(<AdCard ad={AD} layout="side" />);

    scrollIntoView(false);
    expect(impressions()).toHaveLength(0);
    scrollIntoView(true);
    scrollIntoView(true);
    expect(impressions()).toHaveLength(1);
    expect(watchers[0]?.disconnect).toHaveBeenCalled();
  });

  it('counts the click as the partner’s site opens in a new tab', async () => {
    const user = userEvent.setup();
    renderWithClient(<AdCard ad={AD} layout="inline" />);

    expect(screen.getByText('Advert')).toBeVisible();
    const link = screen.getByRole('link', { name: 'Learn more (opens in a new tab)' });
    // jsdom can't open the tab; the count is what matters here.
    link.addEventListener('click', (event) => event.preventDefault());
    await user.click(link);

    expect(mockApi).toHaveBeenCalledWith(`/blog/ads/${AD.id}/click`, {
      method: 'POST',
      auth: false,
      keepalive: true,
    });
  });

  it('shows no picture from another site, and nothing without a headline or web link', () => {
    const { rerender } = renderWithClient(
      <AdCard ad={makeAd({ imageUrl: 'https://placehold.co/300x600/png' })} layout="grid" />,
    );
    expect(screen.getByRole('heading', { name: 'Fresh salads, delivered' })).toBeVisible();
    expect(screen.queryByRole('img')).not.toBeInTheDocument();

    rerender(<AdCard ad={makeAd({ headline: null })} layout="grid" />);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
    rerender(<AdCard ad={makeAd({ linkUrl: 'javascript:alert(1)' })} layout="grid" />);
    expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
  });
});
