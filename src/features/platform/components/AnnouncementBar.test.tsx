import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getPlatformStatus } from '../api';
import { makeAnnouncement, makeStatus } from '../test-data';
import { AnnouncementBar } from './AnnouncementBar';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getPlatformStatus: jest.fn() }));

const DISMISSED_KEY = 'ryh.dismissed-announcements';

const bar = () => screen.findByRole('region', { name: 'Announcements' });

describe('AnnouncementBar', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    localStorage.clear();
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
  });

  it('shows each announcement with its link, most serious first', async () => {
    jest.mocked(getPlatformStatus).mockResolvedValue(
      makeStatus({
        announcements: [
          makeAnnouncement(),
          makeAnnouncement({
            id: 'ann-2',
            level: 'critical',
            title: 'Video visits are down',
            message: 'We are on it.',
            linkLabel: 'Status page',
            linkUrl: 'https://status.example.com',
          }),
        ],
      }),
    );
    renderWithClient(<AnnouncementBar />);

    const items = within(await bar()).getAllByRole('listitem');
    expect(items[0]).toHaveTextContent('Important: Video visits are down We are on it.');
    expect(
      within(items[0] as HTMLElement).getByRole('link', { name: /Status page/ }),
    ).toHaveAttribute('target', '_blank');
    expect(items[1]).toHaveTextContent('News: New cohort opens Jan 6 Places are limited.');
    expect(
      within(items[1] as HTMLElement).getByRole('link', { name: 'See dates' }),
    ).toHaveAttribute('href', '/coaching');
  });

  it('leaves out a link that is not a page or a web address', async () => {
    jest
      .mocked(getPlatformStatus)
      .mockResolvedValue(
        makeStatus({ announcements: [makeAnnouncement({ linkUrl: 'javascript:alert(1)' })] }),
      );
    renderWithClient(<AnnouncementBar />);

    expect(await bar()).toHaveTextContent('New cohort opens Jan 6');
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('remembers a dismissed announcement on this browser', async () => {
    const user = userEvent.setup();
    jest.mocked(getPlatformStatus).mockResolvedValue(
      makeStatus({
        announcements: [makeAnnouncement(), makeAnnouncement({ id: 'fixed', dismissible: false })],
      }),
    );
    const { unmount } = renderWithClient(<AnnouncementBar />);

    await user.click(
      within(await bar()).getByRole('button', { name: 'Dismiss: New cohort opens Jan 6' }),
    );

    expect(within(await bar()).getAllByRole('listitem')).toHaveLength(1);
    expect(screen.queryByRole('button', { name: /Dismiss/ })).not.toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem(DISMISSED_KEY) ?? '[]')).toEqual(['ann-1']);

    unmount();
    renderWithClient(<AnnouncementBar />);
    expect(within(await bar()).getAllByRole('listitem')).toHaveLength(1);
  });

  it('shows nothing when there are no announcements or the status fails', async () => {
    jest.mocked(getPlatformStatus).mockResolvedValue(makeStatus());
    const { unmount } = renderWithClient(<AnnouncementBar />);
    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalled());
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    unmount();

    jest.mocked(getPlatformStatus).mockRejectedValue(new ApiError(504, {}));
    renderWithClient(<AnnouncementBar />);
    await waitFor(() => expect(getPlatformStatus).toHaveBeenCalledTimes(2));
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });
});
