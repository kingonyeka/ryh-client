import { platformStatusSchema } from './schemas';

describe('platformStatusSchema', () => {
  it("reads the API reference's example", () => {
    const status = platformStatusSchema.parse({
      maintenance: { enabled: false, message: null, endsAt: null },
      announcements: [
        {
          id: 'a1',
          title: 'New cohort opens Jan 6',
          message: 'Places are limited.',
          level: 'info',
          linkLabel: 'See dates',
          linkUrl: '/coaching',
          dismissible: true,
          startsAt: '2026-12-12T09:00:00.000Z',
          endsAt: null,
        },
      ],
      flags: { reviews: false, 'coaching.waitlist': true },
    });

    expect(status.announcements[0]?.title).toBe('New cohort opens Jan 6');
    expect(status.flags).toEqual({ reviews: false, 'coaching.waitlist': true });
  });

  it('shows a level it does not know as information', () => {
    const status = platformStatusSchema.parse({
      maintenance: { enabled: false },
      announcements: [{ id: 'a1', title: 'Hello', level: 'celebration', dismissible: true }],
      flags: {},
    });

    expect(status.announcements[0]?.level).toBe('info');
  });

  it('treats a part it cannot read as nothing to show, never as an error', () => {
    const status = platformStatusSchema.parse({ maintenance: 'soon', announcements: 3 });

    expect(status).toEqual({
      maintenance: { enabled: false, message: null, endsAt: null },
      announcements: [],
      flags: {},
    });
  });
});
