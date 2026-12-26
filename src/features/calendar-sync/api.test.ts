import { api } from '@/lib/api-client';

import { createFeed, getFeedStatus, getProgramFeedStatus } from './api';
import { FEED_LINK, FEED_URL, NO_FEED, syncedFeed } from './test-data';

jest.mock('@/lib/api-client', () => ({ api: jest.fn() }));

describe('calendar sync API', () => {
  beforeEach(() => jest.mocked(api).mockReset());

  it('reads the one link’s status without making one (GET /calendar-feed)', async () => {
    jest.mocked(api).mockResolvedValue(NO_FEED);

    await expect(getFeedStatus()).resolves.toEqual(NO_FEED);
    expect(api).toHaveBeenCalledWith('/calendar-feed');
  });

  it('reads the older program link’s status (GET /coaching/calendar)', async () => {
    // With a link, coaching also sends googleUrl and outlookUrl: not needed for the status.
    const synced = syncedFeed();
    jest
      .mocked(api)
      .mockResolvedValue({ ...synced, googleUrl: 'https://g', outlookUrl: 'https://o' });

    await expect(getProgramFeedStatus()).resolves.toEqual(synced);
    expect(api).toHaveBeenCalledWith('/coaching/calendar');
  });

  it('makes the one link, with an Outlook shortcut (POST /calendar-feed)', async () => {
    jest.mocked(api).mockResolvedValue(FEED_LINK);

    const link = await createFeed();

    expect(api).toHaveBeenCalledWith('/calendar-feed', { method: 'POST' });
    expect(link).toMatchObject(FEED_LINK);
    expect(link.outlookUrl).toBe(
      `https://outlook.live.com/calendar/0/addfromweb?url=${encodeURIComponent(FEED_URL)}&name=Reclaim%20Your%20Health`,
    );
  });
});
