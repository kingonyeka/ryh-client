import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeReportSummary } from '@/features/reports/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import type { ReviewBody } from '../api';
import { makeBookingReview, makeReview, REVIEW_OPTIONS } from '../test-data';
import { RateVisitScreen } from './RateVisitScreen';
import { ReviewAction } from './ReviewAction';

const mockReplace = jest.fn();
const mockPush = jest.fn();
let mockQuery = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: mockPush }),
  useSearchParams: () => new URLSearchParams(mockQuery),
  usePathname: () => '/consultations/bk-past/review',
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ID = 'bk-past';
const REVIEW_PATH = `/bookings/${ID}/review`;
const BOOKING = makeMemberBooking({
  id: ID,
  visit: { state: 'completed', canReschedule: false, canCancel: false },
});

/** GETs from `answers`; PUT echoes what was sent, as the API saves it. */
function answerWith(answers: Record<string, unknown> = {}) {
  const all: Record<string, unknown> = {
    [`/bookings/${ID}`]: BOOKING,
    [REVIEW_PATH]: makeBookingReview(),
    '/reviews/options': REVIEW_OPTIONS,
    '/reports': { reports: [makeReportSummary({ id: 'rep-7', bookingId: ID })] },
    ...answers,
  };
  mockApi.mockImplementation(async (path, options) => {
    if (options?.method === 'PUT') {
      const body = options.body as ReviewBody;
      return { review: makeReview({ ...body, contactMe: body.contactMe ?? false }) };
    }
    if (options?.method === 'DELETE') return undefined;
    if (!(path in all)) throw new ApiError(404, { code: 'not_found' });
    const answer = all[path];
    if (answer instanceof ApiError) throw answer;
    return answer;
  });
}

const saved = () =>
  mockApi.mock.calls.filter(([, options]) => options?.method === 'PUT').map(([, o]) => o?.body);

const openScreen = () => renderWithClient(<RateVisitScreen bookingId={ID} />);

describe('RateVisitScreen (RV·01–05)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockQuery = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    window.scrollTo = jest.fn();
  });

  it('rates the visit, then shares it, then says thank you (RV·01 → 02 → 03)', async () => {
    const user = userEvent.setup();
    answerWith();
    openScreen();

    expect(screen.getByRole('status', { name: 'Loading your rating' })).toBeInTheDocument();
    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'How was your consultation with Dr. Dieter?',
      }),
    ).toBeVisible();
    const visit = screen.getByRole('list', { name: 'Your consultation' });
    expect(visit).toHaveTextContent('Fit Consultation');
    expect(visit).toHaveTextContent('Thu 26 Nov');
    expect(visit).toHaveTextContent('30 min');
    expect(screen.getByText('Private unless you share it')).toBeVisible();

    await user.click(screen.getByRole('button', { name: /Continue/ }));
    expect(screen.getByRole('alert')).toHaveTextContent('Pick a star rating to carry on.');
    expect(saved()).toHaveLength(0);

    await user.click(screen.getByRole('radio', { name: '5 stars' }));
    expect(screen.getByText('Excellent')).toBeVisible();
    expect(screen.getByText('5 out of 5 stars')).toBeVisible();
    expect(screen.getByRole('group', { name: 'What went well?' })).toBeVisible();
    await user.click(screen.getByRole('checkbox', { name: 'Listened to me' }));
    expect(screen.getByText('Pick any · 1 selected')).toBeVisible();
    await user.type(screen.getByRole('textbox', { name: /Anything you’d like to add/ }), 'Lovely');
    expect(screen.getByText('6 / 500')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Continue/ }));

    expect(
      await screen.findByRole('heading', {
        level: 1,
        name: 'Would you recommend Reclaim to a friend?',
      }),
    ).toBeVisible();
    expect(saved()[0]).toEqual({
      rating: 5,
      tags: ['listened'],
      comment: 'Lovely',
      recommendScore: null,
      share: false,
    });
    const preview = screen.getByRole('complementary', { name: /Live preview/ });
    expect(within(preview).getByText('Jane T.')).toBeVisible();
    expect(within(preview).getByText('“Lovely”')).toBeVisible();
    expect(within(preview).getByText('Not shared. Only the care team sees it.')).toBeVisible();

    await user.click(screen.getByRole('radio', { name: '9' }));
    await user.click(screen.getByRole('switch', { name: 'Share your words?' }));
    expect(within(preview).getByText('Live')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Submit review/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Thank you, Jane!' }),
    ).toBeVisible();
    expect(saved()[1]).toMatchObject({ rating: 5, recommendScore: 9, share: true });
    expect(screen.getByText('Shared as Jane T.')).toBeVisible();
    expect(screen.getByText('Would recommend · 9/10')).toBeVisible();
    expect(screen.getByRole('link', { name: /Read your report/ })).toHaveAttribute(
      'href',
      '/reports/rep-7',
    );
    expect(screen.getByRole('link', { name: /Go to dashboard/ })).toHaveAttribute('href', '/home');
  });

  it('starts from Call ended’s stars and follows up on a poor rating (RV·05)', async () => {
    const user = userEvent.setup();
    mockQuery = 'stars=2';
    answerWith();
    openScreen();

    expect(await screen.findByRole('radio', { name: '2 stars' })).toBeChecked();
    expect(screen.getByText('Not great')).toBeVisible();
    expect(screen.getByRole('group', { name: 'What could be better?' })).toBeVisible();
    expect(screen.getByRole('checkbox', { name: 'Ask the care team to contact me' })).toBeChecked();
    expect(screen.queryByText('Next: share (optional)')).not.toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Video or sound issues' }));
    await user.click(screen.getByRole('button', { name: /Send feedback/ }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Thanks for telling us' }),
    ).toBeVisible();
    expect(saved()[0]).toEqual({
      rating: 2,
      tags: ['video_problems'],
      comment: null,
      recommendScore: null,
      share: false,
      contactMe: true,
    });
    expect(screen.getByText('Including what you said about video or sound issues')).toBeVisible();
    expect(screen.getByText('By message or phone ending 2290, whichever suits you')).toBeVisible();
    expect(screen.getByText('Contact me')).toBeVisible();
    expect(screen.getByRole('link', { name: /Message the care team now/ })).toHaveAttribute(
      'href',
      expect.stringContaining('/messages'),
    );
  });

  it('only reads the feedback when they’d rather not be contacted', async () => {
    const user = userEvent.setup();
    mockQuery = 'stars=1';
    answerWith();
    openScreen();
    await user.click(
      await screen.findByRole('checkbox', { name: 'Ask the care team to contact me' }),
    );
    await user.click(screen.getByRole('button', { name: /Send feedback/ }));
    expect(await screen.findByText('Dr. Dieter reads it too')).toBeVisible();
    expect(screen.getByText('Including anything you wrote')).toBeVisible();
    expect(screen.queryByText('Contact me')).not.toBeInTheDocument();
    expect(saved()[0]).toMatchObject({ rating: 1, contactMe: false });
  });

  it('edits a saved review: back, edit words, and remove it', async () => {
    const user = userEvent.setup();
    answerWith({ [REVIEW_PATH]: makeBookingReview({ review: makeReview() }) });
    openScreen();

    expect(await screen.findByRole('radio', { name: '5 stars' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Clear next steps' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: /Continue/ }));
    expect(await screen.findByRole('switch', { name: 'Share your words?' })).toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Edit words' }));
    const comment = await screen.findByRole('textbox', { name: /Anything you’d like to add/ });
    await waitFor(() => expect(comment).toHaveFocus());
    await user.click(screen.getByRole('button', { name: /Continue/ }));
    await user.click(await screen.findByRole('button', { name: /Back/ }));

    await user.click(await screen.findByRole('button', { name: 'Remove my review' }));
    await waitFor(() => expect(mockApi).toHaveBeenCalledWith(REVIEW_PATH, { method: 'DELETE' }));
    expect(await screen.findByText('Your review was removed')).toBeVisible();
    expect(mockPush).toHaveBeenCalledWith(`/consultations/${ID}`);
  });

  it('turns a good review poor: drops the good tags and asks about contact afresh', async () => {
    const user = userEvent.setup();
    answerWith({ [REVIEW_PATH]: makeBookingReview({ review: makeReview() }) });
    openScreen();
    const two = await screen.findByRole('radio', { name: '2 stars' });
    await user.click(two);
    expect(screen.getByRole('checkbox', { name: 'Ask the care team to contact me' })).toBeChecked();
    await user.click(screen.getByRole('button', { name: /Send feedback/ }));
    const rating = await screen.findByRole('region', { name: 'Your rating' });
    expect(rating).not.toHaveTextContent('Listened to me');
    expect(saved()[0]).toMatchObject({ rating: 2, tags: [], contactMe: true });
  });

  it('goes back to the visit when it can’t be rated yet', async () => {
    answerWith({ [REVIEW_PATH]: makeBookingReview({ canReview: false }) });
    openScreen();
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(`/consultations/${ID}`));
  });

  it('goes back to the visit when the API says it isn’t open for rating', async () => {
    const user = userEvent.setup();
    mockQuery = 'stars=4';
    answerWith();
    mockApi.mockImplementation(async (path, options) => {
      if (options?.method === 'PUT') throw new ApiError(409, { code: 'review_not_open' });
      if (path === REVIEW_PATH) return makeBookingReview();
      if (path === '/reviews/options') return REVIEW_OPTIONS;
      if (path === '/reports') return { reports: [] };
      return BOOKING;
    });
    openScreen();
    await user.click(await screen.findByRole('button', { name: /Continue/ }));
    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith(`/consultations/${ID}`));
  });

  it('says when the rating didn’t save, and offers to retry a failed load', async () => {
    const user = userEvent.setup();
    mockQuery = 'stars=4';
    answerWith({ '/reviews/options': new ApiError(503, { code: 'unavailable' }) });
    openScreen();

    expect(await screen.findByText("We couldn't load your rating")).toBeVisible();
    answerWith();
    mockApi.mockImplementation(async (path, options) => {
      if (options?.method === 'PUT') throw new ApiError(503, { code: 'unavailable' });
      if (path === REVIEW_PATH) return makeBookingReview();
      if (path === '/reviews/options') return REVIEW_OPTIONS;
      if (path === '/reports') return { reports: [] };
      return BOOKING;
    });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    await user.click(await screen.findByRole('button', { name: /Continue/ }));
    expect(await screen.findByText('Your rating didn’t save')).toBeVisible();
  });

  it('says when the consultation isn’t theirs or doesn’t exist', async () => {
    answerWith({ [`/bookings/${ID}`]: new ApiError(404, { code: 'booking_not_found' }) });
    openScreen();
    expect(await screen.findByText("We couldn't find this consultation")).toBeVisible();
  });
});

describe('ReviewAction (C·A1)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('asks for a rating, or offers to edit one', async () => {
    answerWith();
    const { unmount } = renderWithClient(<ReviewAction bookingId={ID} />);
    expect(await screen.findByRole('link', { name: 'Rate your consultation' })).toHaveAttribute(
      'href',
      `/consultations/${ID}/review`,
    );
    unmount();

    answerWith({ [REVIEW_PATH]: makeBookingReview({ review: makeReview() }) });
    renderWithClient(<ReviewAction bookingId={ID} />);
    expect(await screen.findByRole('link', { name: 'Edit your review' })).toBeVisible();
  });

  it('shows nothing before the visit has taken place', async () => {
    answerWith({ [REVIEW_PATH]: makeBookingReview({ canReview: false }) });
    renderWithClient(<ReviewAction bookingId={ID} />);
    await waitFor(() => expect(mockApi).toHaveBeenCalledWith(REVIEW_PATH));
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
