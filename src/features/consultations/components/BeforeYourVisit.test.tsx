import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import type { VisitPrep } from '../schemas';
import { makeIntake, makeMemberBooking, makePrep, makePrepTask } from '../test-data';
import { BeforeYourVisit } from './BeforeYourVisit';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
/** The drawers have long time lists, so typing into them takes a while. */
const SLOW_TEST_MS = 20_000;
const HOUR_MS = 60 * 60 * 1000;
const NOW = new Date('2027-02-02T15:00:00.000Z');
const STARTS = '2027-02-11T19:00:00.000Z';
const BOOKING = makeMemberBooking({ id: 'bk-next', startsAt: STARTS });
const PREP_PATH = '/bookings/bk-next/prep';
const INTAKE_PATH = '/bookings/bk-next/intake';

type Answer = unknown | ((options?: { method?: string; body?: unknown }) => unknown);

function answerWith(answers: Record<string, Answer>) {
  mockApi.mockImplementation(async (path, options) => {
    const answer = answers[options?.method ? `${options.method} ${path}` : path];
    if (answer === undefined) throw new ApiError(404, { code: 'not_found' });
    return typeof answer === 'function' ? answer(options) : answer;
  });
}

const baseAnswers = (prep: VisitPrep = makePrep('bk-next', STARTS)) => ({
  [PREP_PATH]: prep,
  [INTAKE_PATH]: makeIntake(),
});

const open = (now = NOW) => renderWithClient(<BeforeYourVisit booking={BOOKING} now={now} />);

describe('BeforeYourVisit (C·A4, C·A5)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.open = jest.fn();
  });

  it('lists each task with how far it has got, the check-in, and what the call will cover', async () => {
    answerWith(baseAnswers());
    open();

    expect(
      screen.getByRole('status', { name: 'Loading what to do before your visit' }),
    ).toBeVisible();
    const card = await screen.findByRole('region', { name: 'Before your visit' });
    expect(card).toHaveTextContent('1 of 5 done');
    const rows = within(card).getAllByRole('listitem');
    expect(rows[0]).toHaveTextContent(
      'Log your blood pressure each morning7 of 7 readings loggedDone',
    );
    expect(rows[1]).toHaveTextContent('By Mon 8 Feb');
    expect(
      within(rows[1] as HTMLElement).getByRole('button', { name: /^Upload results/ }),
    ).toBeVisible();
    // Nine days out, the weigh-in has nothing to do yet.
    expect(rows[2]).toHaveTextContent('Thu 11 Feb · on the morning of your visit');
    expect(within(rows[2] as HTMLElement).queryByRole('button')).not.toBeInTheDocument();
    expect(
      within(card).getByRole('checkbox', { name: /Write down how you feel/ }),
    ).not.toBeChecked();
    expect(rows[4]).toHaveTextContent('Answer the 4-question check-in1 of 4 answered');

    const cover = screen.getByRole('region', { name: "What we'll cover" });
    expect(cover).toHaveTextContent('Based on your last visit and your plan.');
    expect(within(cover).getAllByRole('listitem')).toHaveLength(3);
  });

  it('ticks a check-in at once, and puts it back when it doesn’t save', async () => {
    const user = userEvent.setup();
    const prep = makePrep('bk-next', STARTS);
    const ticked = prep.prep && {
      ...prep,
      prep: {
        ...prep.prep,
        tasks: prep.prep.tasks.map((task) =>
          task.id === 'task-4' ? { ...task, done: true, progress: { done: 1, of: 1 } } : task,
        ),
      },
    };
    answerWith({
      ...baseAnswers(),
      [`POST ${PREP_PATH}/tasks/task-4`]: () => {
        throw new ApiError(503, { code: 'unavailable' });
      },
    });
    open();
    const box = await screen.findByRole('checkbox', { name: /Write down how you feel/ });
    await user.click(box);
    expect(mockApi).toHaveBeenCalledWith(`${PREP_PATH}/tasks/task-4`, {
      method: 'POST',
      body: { done: true },
    });
    expect(await screen.findByRole('alert')).toHaveTextContent(/That tick didn.t save/);
    await waitFor(() => expect(box).not.toBeChecked());

    answerWith({ ...baseAnswers(), [`POST ${PREP_PATH}/tasks/task-4`]: ticked });
    await user.click(box);
    expect(box).toBeChecked();
  });

  it('uploads a result, then offers to view it (C·A5)', async () => {
    const user = userEvent.setup();
    const uploaded = {
      id: 'doc-1',
      title: 'Fasting blood test',
      kind: 'lab_result',
      takenOn: null,
      file: { name: 'results.pdf', type: 'application/pdf', size: 2048 },
      createdAt: NOW.toISOString(),
    };
    answerWith({
      ...baseAnswers(),
      'POST /health/documents': uploaded,
      '/health/documents/doc-1': { ...uploaded, link: 'https://files.example.com/doc-1' },
    });
    open();

    await user.click(await screen.findByRole('button', { name: /^Upload results/ }));
    const drawer = await screen.findByRole('dialog', { name: 'Upload your results' });
    expect(within(drawer).getByRole('textbox', { name: 'What is it?' })).toHaveValue(
      'Fasting blood test',
    );

    await user.click(within(drawer).getByRole('button', { name: 'Upload' }));
    expect(within(drawer).getByRole('alert')).toHaveTextContent('Choose a file to upload.');

    const input = within(drawer).getByLabelText('Your file');
    await user.upload(input, new File(['%PDF'], 'results.pdf', { type: 'application/pdf' }));
    expect(within(drawer).getByText('results.pdf')).toBeVisible();
    await user.click(within(drawer).getByRole('button', { name: 'Upload' }));

    const [, options] =
      mockApi.mock.calls.find(
        ([path, o]) => path === '/health/documents' && o?.method === 'POST',
      ) ?? [];
    const form = options?.body as FormData;
    expect(form.get('title')).toBe('Fasting blood test');
    expect(form.get('kind')).toBe('lab_result');
    expect((form.get('file') as File).name).toBe('results.pdf');

    expect(await screen.findByText('Fasting blood test uploaded')).toBeVisible();
    expect(screen.getByText('Dr. Dieter will review it before Thu 11 Feb.')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'View' }));
    expect(window.open).toHaveBeenCalledWith(
      'https://files.example.com/doc-1',
      '_blank',
      'noopener',
    );
  });

  it('refuses a file it can’t send, and says when an upload fails', async () => {
    const user = userEvent.setup({ applyAccept: false });
    answerWith({
      ...baseAnswers(),
      'POST /health/documents': () => {
        throw new ApiError(503, { code: 'unavailable' });
      },
    });
    open();
    await user.click(await screen.findByRole('button', { name: /^Upload results/ }));
    const drawer = await screen.findByRole('dialog', { name: 'Upload your results' });
    const input = within(drawer).getByLabelText('Your file');

    await user.upload(input, new File(['x'], 'notes.txt', { type: 'text/plain' }));
    expect(within(drawer).getByRole('alert')).toHaveTextContent(
      'Choose a PDF, Word document, PNG or JPG.',
    );

    await user.upload(input, new File(['x'], 'scan.png', { type: 'image/png' }));
    await user.clear(within(drawer).getByRole('textbox', { name: 'What is it?' }));
    await user.click(within(drawer).getByRole('button', { name: 'Upload' }));
    expect(within(drawer).getByText('Give it a name, e.g. Fasting blood test.')).toBeVisible();

    await user.type(within(drawer).getByRole('textbox', { name: 'What is it?' }), 'Lipid panel');
    await user.click(within(drawer).getByRole('button', { name: 'Upload' }));
    expect(await within(drawer).findByText('Your file didn’t upload')).toBeVisible();
  });

  it(
    'logs a blood-pressure reading from its task',
    async () => {
      const user = userEvent.setup();
      const prep = makePrep('bk-next', STARTS, [
        makePrepTask({ progress: { done: 3, of: 7 }, done: false }),
      ]);
      answerWith({
        ...baseAnswers(prep),
        'POST /health/readings': ({ body }: { body: { value: number; value2: number } }) => {
          if (body.value2 >= body.value) {
            throw new ApiError(400, {
              code: 'reading_out_of_range',
              errors: [{ field: 'value2', message: 'Check the second (diastolic) number' }],
            });
          }
          return {
            id: 'r-1',
            kind: 'blood_pressure',
            label: 'Blood pressure',
            unit: 'mmHg',
            value: body.value,
            value2: body.value2,
            note: null,
            measuredAt: NOW.toISOString(),
          };
        },
      });
      open();

      await user.click(await screen.findByRole('button', { name: /^Log a reading/ }));
      const drawer = await screen.findByRole('dialog', { name: 'Log your blood pressure' });
      await user.click(within(drawer).getByRole('button', { name: /Save reading/ }));
      expect(within(drawer).getByText('Enter your blood pressure')).toBeVisible();
      expect(within(drawer).getByText('Add the second (diastolic) number')).toBeVisible();

      await user.type(
        within(drawer).getByRole('textbox', { name: 'Top number (systolic)' }),
        '128',
      );
      await user.type(
        within(drawer).getByRole('textbox', { name: 'Bottom number (diastolic)' }),
        '82',
      );
      await user.type(
        within(drawer).getByRole('textbox', { name: 'Note (optional)' }),
        'Before coffee',
      );
      await user.click(within(drawer).getByRole('button', { name: /Save reading/ }));

      const [, options] = mockApi.mock.calls.find(([path]) => path === '/health/readings') ?? [];
      expect(options?.body).toMatchObject({
        kind: 'blood_pressure',
        value: 128,
        value2: 82,
        note: 'Before coffee',
        measuredAt: expect.any(String),
        idempotencyKey: expect.any(String),
      });
      expect(await screen.findByText('Reading saved')).toBeVisible();
    },
    SLOW_TEST_MS,
  );

  it('offers the weigh-in on the morning of the visit', async () => {
    const user = userEvent.setup();
    answerWith(baseAnswers());
    open(new Date(Date.parse(STARTS) - 2 * HOUR_MS));
    await user.click(await screen.findByRole('button', { name: /^Log weight/ }));
    expect(await screen.findByRole('dialog', { name: 'Log your weight' })).toBeVisible();
  });

  it('leaves the card out with nothing asked, and offers to retry a failed load', async () => {
    const user = userEvent.setup();
    answerWith({
      [PREP_PATH]: { bookingId: 'bk-next', startsAt: STARTS, prep: null },
      [INTAKE_PATH]: makeIntake({ questions: [] }),
    });
    const { unmount } = open();
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: /Loading/ })).not.toBeInTheDocument(),
    );
    expect(screen.queryByRole('region')).not.toBeInTheDocument();
    unmount();

    answerWith({ [INTAKE_PATH]: makeIntake() });
    open();
    expect(await screen.findByText("We couldn't load what to do before your visit")).toBeVisible();
    answerWith(baseAnswers());
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('region', { name: 'Before your visit' })).toBeVisible();
  });
});
