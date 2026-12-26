import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { FEED_LINK, syncedFeed } from '@/features/calendar-sync/test-data';
import { makeReport } from '@/features/reports/test-data';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { consultationAnswers, NEXT_ID, PAST_ID } from '../test-answers';
import { makeIntake, makeMemberBooking } from '../test-data';
import { ConsultationScreen } from './ConsultationScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
  apiBlob: jest.fn(),
}));
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const mockApi = jest.mocked(api);
const HOUR_MS = 60 * 60 * 1000;
const INTAKE_PATH = `/bookings/${NEXT_ID}/intake`;
const copy = <T,>(value: T) => JSON.parse(JSON.stringify(value)) as T;
const inHours = (hours: number) => new Date(Date.now() + hours * HOUR_MS).toISOString();

/** GETs come from `answers`; PUT …/intake goes to `onSave` when there is one. */
function answerWith(answers: Record<string, unknown>, onSave?: (body: unknown) => unknown) {
  mockApi.mockImplementation(async (path, options) => {
    if (options?.method === 'PUT') return onSave?.(options.body);
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

const answers = () => consultationAnswers(new Date());

describe('ConsultationScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  describe('before the call', () => {
    it('shows when it starts, its details and what can still be changed (C·A4)', async () => {
      answerWith(answers());
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      expect(screen.getByRole('status', { name: 'Loading your consultation' })).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', { level: 1, name: 'Metabolic Reset Fit Consultation' }),
      ).toBeInTheDocument();
      expect(screen.getByText(/^Upcoming ·/)).toBeInTheDocument();
      expect(screen.getByText(/^Starts in 9 days ·/)).toBeInTheDocument();
      expect(screen.getByText(/^The waiting room opens at/)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Join call' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Cancel visit' })).toBeVisible();
      expect(screen.getByRole('link', { name: 'Reschedule' })).toHaveAttribute(
        'href',
        '/consultations/bk-next/reschedule',
      );
      const details = screen.getByRole('region', { name: 'Visit details' });
      expect(details).toHaveTextContent('ReferenceBK-CXAL7X');
      expect(within(details).getByRole('link', { name: 'See your receipt' })).toHaveAttribute(
        'href',
        '/orders/order-fit',
      );
      expect(screen.getByText(/^Free to reschedule or cancel until/)).toBeInTheDocument();
      expect(
        within(screen.getByRole('region', { name: 'From your last visit' })).getByRole('link'),
      ).toHaveAttribute('href', '/reports/rep-1');
    });

    it('has no questions card when Dr. Dieter asks none, and no receipt for a free call', async () => {
      answerWith(answers());
      renderWithClient(<ConsultationScreen bookingId="bk-later" />);

      expect(await screen.findByText('No charge')).toBeInTheDocument();
      await waitFor(() =>
        expect(
          screen.queryByRole('status', { name: "Loading Dr. Dieter's questions" }),
        ).not.toBeInTheDocument(),
      );
      expect(screen.queryByRole('heading', { name: 'Before your visit' })).not.toBeInTheDocument();
    });

    it('opens the waiting room, and says it is too late to change it', async () => {
      const soon = makeMemberBooking({
        id: NEXT_ID,
        startsAt: inHours(0.1),
        visit: { canCheckIn: true, canReschedule: false, canCancel: false },
      });
      answerWith({ ...answers(), [`/bookings/${NEXT_ID}`]: soon });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      expect(await screen.findByText(/^Starts in \d+ min ·/)).toBeInTheDocument();
      expect(screen.getByText(/^The waiting room is open/)).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Join call' })).toHaveAttribute(
        'href',
        '/consultations/bk-next/visit',
      );
      expect(screen.getByText(/less than 24 hours away/)).toBeInTheDocument();
    });

    it('says when Dr. Dieter has to move it', async () => {
      const moved = makeMemberBooking({
        id: NEXT_ID,
        startsAt: inHours(30),
        visit: { rebookRequested: true },
      });
      answerWith({ ...answers(), [`/bookings/${NEXT_ID}`]: moved });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      expect(await screen.findByText("Dr. Dieter can't make this time")).toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Pick a new time' })).toHaveAttribute(
        'href',
        '/consultations/bk-next/reschedule',
      );
      expect(screen.queryByText(/^Free to reschedule/)).not.toBeInTheDocument();
    });

    it('opens Google Calendar with the one link', async () => {
      const user = userEvent.setup();
      answerWith({ ...answers(), '/calendar-feed': FEED_LINK });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      await user.click(await screen.findByRole('button', { name: 'Sync calendar' }));
      const dialog = screen.getByRole('dialog', { name: 'Sync your calendar' });
      expect(dialog).toHaveTextContent('Moved and cancelled ones update by themselves');

      expect(
        await within(dialog).findByRole('link', { name: /Add to Google Calendar/ }),
      ).toHaveAttribute('href', FEED_LINK.googleUrl);
      expect(within(dialog).queryByRole('link', { name: /Apple/ })).not.toBeInTheDocument();

      await user.click(within(dialog).getByRole('button', { name: 'Close' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('has nothing to add once their calendar has synced', async () => {
      answerWith({ ...answers(), '/calendar-feed': syncedFeed() });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      expect(await screen.findByRole('button', { name: 'Join call' })).toBeInTheDocument();
      await waitFor(() =>
        expect(
          screen.queryByRole('status', { name: 'Checking your calendar' }),
        ).not.toBeInTheDocument(),
      );
      expect(screen.queryByRole('button', { name: 'Sync calendar' })).not.toBeInTheDocument();
    });

    it('says when the calendar link could not be made', async () => {
      const user = userEvent.setup();
      answerWith(answers());
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      await user.click(await screen.findByRole('button', { name: 'Sync calendar' }));

      const dialog = screen.getByRole('dialog', { name: 'Sync your calendar' });
      expect(
        await within(dialog).findByText("We couldn't make your calendar link"),
      ).toBeInTheDocument();
    });
  });

  describe("Dr. Dieter's questions", () => {
    /** The check-in row on "Before your visit" opens the questions in a drawer. */
    async function openQuestions(user: ReturnType<typeof userEvent.setup>) {
      const card = await screen.findByRole('region', { name: 'Before your visit' });
      await user.click(within(card).getByRole('button', { name: /^Answer/ }));
      return screen.findByRole('dialog', { name: 'Answer the 4-question check-in' });
    }

    it('saves each answer when they move on, and checks the required ones before sending', async () => {
      const user = userEvent.setup();
      const intake = makeIntake();
      const save = jest.fn((body: unknown) => {
        const { answers: sent, submit } = body as {
          answers: { questionId: string; value: string }[];
          submit?: boolean;
        };
        for (const { questionId, value } of sent) {
          const question = intake.questions.find((item) => item.id === questionId);
          if (question) question.answer = value;
        }
        if (submit) intake.submittedAt = '2026-11-20T12:00:00.000Z';
        return copy(intake);
      });
      answerWith({ ...answers(), [INTAKE_PATH]: copy(intake) }, save);
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      const card = await screen.findByRole('region', { name: 'Before your visit' });
      expect(card).toHaveTextContent('1 of 4 answered');
      const drawer = await openQuestions(user);

      await user.click(within(drawer).getByRole('button', { name: 'Send to Dr. Dieter' }));
      expect(within(drawer).getByText('Please answer this question.')).toBeInTheDocument();
      expect(save).not.toHaveBeenCalled();

      await user.click(within(drawer).getByRole('radio', { name: 'No' }));
      expect(save).toHaveBeenLastCalledWith({ answers: [{ questionId: 'q-meds', value: 'no' }] });
      expect(await within(card).findByText('2 of 4 answered')).toBeInTheDocument();
      expect(within(drawer).queryByText('Please answer this question.')).not.toBeInTheDocument();

      await user.type(
        within(drawer).getByRole('textbox', {
          name: 'How many glasses of water do you drink a day? (optional)',
        }),
        '6',
      );
      await user.tab();
      expect(await within(card).findByText('3 of 4 answered')).toBeInTheDocument();

      // Leaving a field without changing it saves nothing.
      const saves = save.mock.calls.length;
      await user.click(
        within(drawer).getByRole('textbox', { name: 'What would you most like to change first?' }),
      );
      await user.tab();
      expect(save).toHaveBeenCalledTimes(saves);

      await user.click(within(drawer).getByRole('button', { name: 'Send to Dr. Dieter' }));
      expect(save).toHaveBeenLastCalledWith({ answers: [], submit: true });
      expect(await within(card).findByText('Done Fri 20 Nov')).toBeVisible();
      await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
      expect(within(card).getByRole('button', { name: /^Change/ })).toBeVisible();
    });

    it("keeps a number that isn't one out of what is saved", async () => {
      const user = userEvent.setup();
      const save = jest.fn(() => makeIntake());
      answerWith(answers(), save);
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      const drawer = await openQuestions(user);
      const field = within(drawer).getByRole('textbox', { name: /glasses of water/ });
      await user.type(field, 'lots');
      await user.tab();
      expect(field).toHaveAccessibleDescription('Enter a number, e.g. 6.');
      expect(save).not.toHaveBeenCalled();

      // The other answers still save.
      await user.click(within(drawer).getByRole('radio', { name: 'Yes' }));
      expect(save).toHaveBeenLastCalledWith({ answers: [{ questionId: 'q-meds', value: 'yes' }] });
    });

    it('shows why an answer was refused, next to it', async () => {
      const user = userEvent.setup();
      answerWith(answers(), () => {
        throw new ApiError(400, {
          code: 'validation_failed',
          errors: [{ field: 'answers.0.value', message: 'Pick 1 to 5' }],
        });
      });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      const drawer = await openQuestions(user);
      await user.click(within(drawer).getByRole('radio', { name: '4' }));

      await waitFor(() =>
        expect(
          within(drawer).getByRole('group', { name: 'How well do you sleep? (optional)' }),
        ).toHaveAccessibleDescription('1 is badly, 5 is very well. Pick 1 to 5'),
      );
      expect(screen.queryByText("Your answers weren't saved")).not.toBeInTheDocument();
      expect(within(drawer).getByText('Not saved yet.')).toBeInTheDocument();
    });

    it.each([
      ['intake_closed', 409, /The call has started/],
      ['internal_error', 500, /Please check your connection/],
    ])('says when saving fails (%s)', async (code, status, message) => {
      const user = userEvent.setup();
      answerWith(answers(), () => {
        throw new ApiError(status, { code });
      });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      const drawer = await openQuestions(user);
      await user.click(within(drawer).getByRole('radio', { name: '4' }));

      const alert = await within(drawer).findByRole('alert');
      expect(alert).toHaveTextContent("Your answers weren't saved");
      expect(alert).toHaveTextContent(message);
    });

    it('shows the answers as they were once the call has started', async () => {
      const user = userEvent.setup();
      answerWith({
        ...answers(),
        [INTAKE_PATH]: makeIntake({ editable: false, submittedAt: '2026-11-20T12:00:00.000Z' }),
      });
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      const card = await screen.findByRole('region', { name: 'Before your visit' });
      await user.click(within(card).getByRole('button', { name: /^See answers/ }));
      const drawer = await screen.findByRole('dialog', { name: 'Answer the 4-question check-in' });
      expect(within(drawer).getByText('My energy after lunch')).toBeInTheDocument();
      expect(within(drawer).getAllByText('Not answered')).toHaveLength(3);
      expect(within(drawer).queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('offers to try again when they fail to load', async () => {
      const user = userEvent.setup();
      const all = answers();
      const { [INTAKE_PATH]: intake, ...rest } = all;
      answerWith(rest);
      renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

      expect(
        await screen.findByText("We couldn't load what to do before your visit"),
      ).toBeVisible();
      answerWith({ ...rest, [INTAKE_PATH]: intake });
      await user.click(screen.getByRole('button', { name: 'Try again' }));

      expect(await screen.findByRole('region', { name: 'Before your visit' })).toBeInTheDocument();
    });
  });

  describe('after the call', () => {
    it("shows the report and Dr. Dieter's recommendations, and downloads the PDF (C·A1)", async () => {
      const user = userEvent.setup();
      const blob = new Blob(['%PDF']);
      jest.mocked(apiBlob).mockResolvedValue({ blob, filename: 'Reclaim-report-BK-CXAL7X.pdf' });
      answerWith(answers());
      renderWithClient(<ConsultationScreen bookingId={PAST_ID} />);

      expect(
        await screen.findByRole('heading', { name: 'Your Fit Consultation report' }),
      ).toBeInTheDocument();
      expect(screen.getByText(/^Completed ·/)).toBeInTheDocument();
      const plan = screen.getByRole('region', { name: "Dr. Dieter's recommendations" });
      expect(within(plan).getAllByRole('listitem')).toHaveLength(3);
      expect(plan).toHaveTextContent('Add two short strength sessionsMovement');
      expect(within(plan).getByText('1 of 3 in your plan')).toBeVisible();
      expect(within(plan).getByText('In your plan')).toBeVisible();
      expect(within(plan).getByText(/Weekdays · 12:00 PM · until Sat 28 Nov/)).toBeVisible();
      expect(within(plan).getAllByRole('button', { name: /^Add to my plan/ })).toHaveLength(2);
      expect(screen.getByRole('region', { name: 'What we found' })).toHaveTextContent(
        'Energy dips after lunch',
      );
      const suggested = screen.getByRole('region', { name: 'Suggested next' });
      expect(within(suggested).getAllByRole('link')).toHaveLength(1);
      expect(within(suggested).getByRole('link', { name: 'See the program' })).toHaveAttribute(
        'href',
        '/coaching',
      );
      expect(screen.getByRole('region', { name: 'Visit notes' })).toHaveTextContent(
        'Start on Monday.',
      );

      await user.click(screen.getByRole('button', { name: 'Download PDF' }));
      expect(apiBlob).toHaveBeenCalledWith('/reports/rep-1/pdf');
      await waitFor(() =>
        expect(saveFile).toHaveBeenCalledWith(blob, 'Reclaim-report-BK-CXAL7X.pdf'),
      );
    });

    it('shows the rating button it is given once the visit has taken place', async () => {
      answerWith(answers());
      const { unmount } = renderWithClient(
        <ConsultationScreen bookingId={PAST_ID} reviewAction={<a href="/rate">Rate it</a>} />,
      );
      expect(await screen.findByRole('link', { name: 'Rate it' })).toBeVisible();
      unmount();

      renderWithClient(
        <ConsultationScreen bookingId={NEXT_ID} reviewAction={<a href="/rate">Rate it</a>} />,
      );
      expect(await screen.findByText(/^Upcoming ·/)).toBeInTheDocument();
      expect(screen.queryByRole('link', { name: 'Rate it' })).not.toBeInTheDocument();
    });

    it('leaves out the parts Dr. Dieter left empty, and says when the PDF fails', async () => {
      const user = userEvent.setup();
      jest.mocked(apiBlob).mockRejectedValue(new TypeError('Failed to fetch'));
      const content = { summary: 'All good.', whatWeFound: [], plan: [], nextSteps: [] };
      answerWith({ ...answers(), '/reports/rep-1': makeReport({ content, recommendations: [] }) });
      renderWithClient(<ConsultationScreen bookingId={PAST_ID} />);

      expect(await screen.findByText('All good.')).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'What we found' })).not.toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'Suggested next' })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'Download PDF' }));
      expect(await screen.findByText("Your report didn't download")).toBeInTheDocument();
    });

    it('offers to try again when the report or the list of reports fails', async () => {
      const user = userEvent.setup();
      const { '/reports/rep-1': report, '/reports': list, ...rest } = answers();
      answerWith(rest);
      renderWithClient(<ConsultationScreen bookingId={PAST_ID} />);

      expect(await screen.findByText("We couldn't load your report")).toBeInTheDocument();
      answerWith({ ...rest, '/reports': list });
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      await waitFor(() => expect(mockApi).toHaveBeenCalledWith('/reports/rep-1'));

      answerWith({ ...rest, '/reports': list, '/reports/rep-1': report });
      await user.click(await screen.findByRole('button', { name: 'Try again' }));
      expect(await screen.findByRole('region', { name: 'Your report' })).toBeInTheDocument();
    });

    it.each([
      ['completed', 'confirmed', 'Your report is on its way'],
      ['no_show', 'confirmed', 'We missed you'],
      ['missed', 'confirmed', "We're sorry, this call didn't happen"],
      [null, 'cancelled', 'This consultation was cancelled'],
      [null, 'conflict', 'This time was taken while you paid'],
      [null, 'expired', 'This time is no longer held'],
    ])('explains a %s visit of a %s booking', async (state, status, message) => {
      const booking = makeMemberBooking({
        id: PAST_ID,
        status,
        startsAt: inHours(-48),
        visit: state ? { state } : null,
      });
      answerWith({ [`/bookings/${PAST_ID}`]: booking, '/reports': { reports: [] } });
      renderWithClient(<ConsultationScreen bookingId={PAST_ID} />);

      expect(await screen.findByText(message)).toBeInTheDocument();
    });

    it('sends someone to pay for a call the care team booked', async () => {
      const held = makeMemberBooking({
        id: PAST_ID,
        status: 'held',
        startsAt: inHours(48),
        visit: null,
      });
      answerWith({ [`/bookings/${PAST_ID}`]: held, '/reports': { reports: [] } });
      renderWithClient(<ConsultationScreen bookingId={PAST_ID} />);

      expect(await screen.findByRole('link', { name: 'Pay for this call' })).toHaveAttribute(
        'href',
        '/consultations/bk-past/pay',
      );
    });
  });

  it("says when the consultation isn't theirs", async () => {
    mockApi.mockRejectedValue(new ApiError(404, { code: 'booking_not_found' }));
    renderWithClient(<ConsultationScreen bookingId="bk-x" />);

    expect(await screen.findByText("We couldn't find this consultation")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Back to Consultations' })).toHaveAttribute(
      'href',
      '/consultations',
    );
  });

  it('offers to try again when it fails to load', async () => {
    const user = userEvent.setup();
    mockApi.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

    expect(await screen.findByText("We couldn't load this consultation")).toBeInTheDocument();
    answerWith(answers());
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Metabolic Reset Fit Consultation' }),
    ).toBeInTheDocument();
  });

  it('brings signed-out people back from an email link after they log in', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderWithClient(<ConsultationScreen bookingId={NEXT_ID} />);

    await waitFor(() =>
      expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Fconsultations%2Fbk-next'),
    );
  });
});
