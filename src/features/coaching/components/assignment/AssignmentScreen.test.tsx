import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { makeAssignmentDetail, makeAssignments, makeSubmission } from '../../test-data';
import { AUTOSAVE_MS } from './AnswerForm';
import { AssignmentScreen } from './AssignmentScreen';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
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
const ENROLMENT = makeEnrolment();
const PATH = `/coaching/enrolments/${ENROLMENT.id}/assignments/3`;
/** Thursday 28 January 2027: due in four days. */
const NOW = new Date('2027-01-28T12:00:00.000Z');

type Answers = Record<string, unknown>;

const MEMBER: Answers = {
  'GET /coaching/me': makeMe({ hold: null, currentEnrolmentId: ENROLMENT.id }),
  [`GET /coaching/enrolments/${ENROLMENT.id}`]: ENROLMENT,
  [`GET /coaching/enrolments/${ENROLMENT.id}/assignments`]: makeAssignments(),
};

function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path, options) => {
    const key = `${options?.method ?? 'GET'} ${path}`;
    if (!(key in answers)) throw new ApiError(404, { title: 'Not found', status: 404 });
    const answer = answers[key];
    if (answer instanceof ApiError) throw answer;
    return typeof answer === 'function' ? (answer as () => unknown)() : answer;
  });
}

async function renderAssignment(answers: Answers) {
  answerWith({ ...MEMBER, ...answers });
  renderWithClient(<AssignmentScreen week={3} />);
  await waitFor(() => expect(screen.queryByRole('status', { name: /Loading/ })).toBeNull());
}

const calls = (method: string, path: string) =>
  mockApi.mock.calls.filter(([url, options]) => url === path && options?.method === method);

describe('AssignmentScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    mockApi.mockReset();
    mockReplace.mockReset();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('shows the task and saves the answers as they type (MT·08)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const saved = makeAssignmentDetail({
      state: 'draft',
      submission: makeSubmission({ updatedAt: NOW.toISOString() }),
    });
    await renderAssignment({ [`GET ${PATH}`]: makeAssignmentDetail(), [`PUT ${PATH}`]: saved });

    const crumbs = screen.getByRole('navigation', { name: 'Breadcrumb' });
    expect(within(crumbs).getByRole('link', { name: 'Coaching' })).toHaveAttribute(
      'href',
      '/learn/coaching',
    );
    expect(screen.getByRole('heading', { level: 1, name: '3-day meal timing log' })).toBeVisible();
    expect(screen.getByText('Due in 4 days')).toBeVisible();
    expect(screen.getByRole('link', { name: /Download/ })).toHaveAttribute(
      'href',
      'https://files.example.com/template.pdf',
    );
    expect(screen.getByText('Real times, not ideal ones')).toBeVisible();
    expect(screen.getByText('Within 2 days')).toBeVisible();

    await user.type(
      screen.getByRole('textbox', { name: "2. What is one change you'll try next week?" }),
      'Dinner by 8',
    );
    expect(calls('PUT', PATH)).toHaveLength(0);
    act(() => jest.advanceTimersByTime(AUTOSAVE_MS));

    await waitFor(() =>
      expect(mockApi).toHaveBeenCalledWith(PATH, {
        method: 'PUT',
        body: { answers: { q2: 'Dinner by 8' } },
      }),
    );
    expect(await screen.findByText('Draft saved just now')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Save draft' }));
    await waitFor(() => expect(calls('PUT', PATH)).toHaveLength(2));
  });

  it('attaches, checks and removes files', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime, applyAccept: false });
    const file = {
      id: 'file-log',
      name: 'meal-log.png',
      bytes: 1_800_000,
      contentType: 'image/png',
      url: 'https://files.example.com/meal-log.png',
    };
    let detail = makeAssignmentDetail();
    await renderAssignment({
      [`GET ${PATH}`]: () => detail,
      [`POST ${PATH}/files`]: () => {
        detail = makeAssignmentDetail({
          state: 'draft',
          submission: makeSubmission({ files: [file] }),
        });
        return file;
      },
      [`DELETE ${PATH}/files/file-log`]: () => {
        detail = makeAssignmentDetail({ state: 'draft', submission: makeSubmission() });
        return undefined;
      },
    });
    const picker = screen.getByLabelText(/Drag a file here or browse/);

    await user.upload(picker, new File(['notes'], 'notes.txt', { type: 'text/plain' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'notes.txt: Only PDF, JPG or PNG files can be attached.',
    );
    expect(calls('POST', `${PATH}/files`)).toHaveLength(0);

    await user.upload(picker, new File(['png'], 'meal-log.png', { type: 'image/png' }));
    expect(await screen.findByText('1.8 MB · uploaded')).toBeVisible();
    const [, options] = calls('POST', `${PATH}/files`)[0] ?? [];
    expect(options?.body).toBeInstanceOf(FormData);
    expect(options?.idempotencyKey).toEqual(expect.any(String));

    await user.click(screen.getByRole('button', { name: 'Remove meal-log.png' }));
    await waitFor(() => expect(screen.queryByText('1.8 MB · uploaded')).not.toBeInTheDocument());
  });

  it('explains a file the API refuses', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderAssignment({
      [`GET ${PATH}`]: makeAssignmentDetail(),
      [`POST ${PATH}/files`]: new ApiError(413, {
        title: 'Too large',
        status: 413,
        code: 'file_too_large',
      }),
    });

    await user.upload(
      screen.getByLabelText(/Drag a file here or browse/),
      new File(['pdf'], 'scan.pdf', { type: 'application/pdf' }),
    );
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'scan.pdf: Files can be up to 10 MB.',
    );
  });

  it('marks the questions left empty, then submits', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const draft = makeAssignmentDetail({ state: 'draft', submission: makeSubmission() });
    await renderAssignment({
      [`GET ${PATH}`]: draft,
      [`POST ${PATH}/submit`]: new ApiError(400, {
        title: 'Answer every question before submitting',
        status: 400,
        code: 'answers_missing',
        errors: [{ field: 'answers.q2', message: 'Required' }],
      }),
    });

    await user.click(screen.getByRole('button', { name: 'Submit assignment' }));
    expect(await screen.findByText('Answer this question before you submit.')).toBeVisible();

    answerWith({
      ...MEMBER,
      [`GET ${PATH}`]: draft,
      [`POST ${PATH}/submit`]: makeAssignmentDetail({
        state: 'submitted',
        submission: makeSubmission({
          status: 'submitted',
          answers: { q1: 'Around 9 pm', q2: 'Dinner by 8' },
          submittedAt: '2027-01-28T12:00:00.000Z',
        }),
      }),
    });
    await user.click(screen.getByRole('button', { name: 'Submit assignment' }));

    expect(
      await screen.findByRole('heading', { name: "Waiting for Dr. Dieter's feedback" }),
    ).toBeVisible();
    const sent = screen.getByRole('region', { name: 'Your submission' });
    expect(sent).toHaveTextContent('Dinner by 8');
    expect(screen.getAllByText('Submitted')).not.toHaveLength(0);
    expect(screen.getByText('Within 2 days')).toBeVisible();
  });

  it("shows Dr. Dieter's feedback and next week's focus (MT·09)", async () => {
    await renderAssignment({
      [`GET ${PATH}`]: makeAssignmentDetail({
        state: 'reviewed',
        submission: makeSubmission({
          status: 'reviewed',
          answers: { q1: 'Around 9 pm', q2: 'Dinner by 8' },
          files: [
            {
              id: 'file-log',
              name: 'meal-log-week3.jpg',
              bytes: 1_800_000,
              contentType: 'image/jpeg',
              url: 'https://files.example.com/meal-log.jpg',
            },
          ],
          submittedAt: '2027-01-30T23:40:00.000Z',
          feedback: 'A really honest log, thank you.',
          focusNext: 'protein snack at 4 pm · dinner by 7:30 pm',
          reviewerName: 'Dr. Dieter',
          reviewedAt: '2027-02-03T10:12:00.000Z',
        }),
      }),
    });

    const feedback = screen.getByRole('region', { name: 'Feedback from Dr. Dieter' });
    expect(feedback).toHaveTextContent('A really honest log, thank you.');
    expect(feedback).toHaveTextContent(
      'Your focus for Week 4: protein snack at 4 pm · dinner by 7:30 pm',
    );
    expect(within(feedback).getByRole('link', { name: 'Reply to Dr. Dieter' })).toHaveAttribute(
      'href',
      '/messages?new=1&topic=coaching',
    );
    expect(screen.getByRole('link', { name: /View meal-log-week3.jpg/ })).toHaveAttribute(
      'href',
      'https://files.example.com/meal-log.jpg',
    );
    expect(screen.getByText('Next assignment').nextSibling).toHaveTextContent(/^Opens /);
  });

  it('says when the assignment opens', async () => {
    await renderAssignment({ [`GET ${PATH}`]: makeAssignmentDetail({ state: 'opens_with_week' }) });

    expect(screen.getByText(/This assignment opens after the Week 3 live class/)).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Submit assignment' })).not.toBeInTheDocument();
  });

  it('explains a paused place, and offers to try again after an error', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderAssignment({
      [`GET ${PATH}`]: new ApiError(403, {
        title: 'Paused',
        status: 403,
        code: 'enrolment_paused',
      }),
    });
    expect(screen.getByText('Your place is paused')).toBeVisible();

    mockApi.mockReset();
    await renderAssignment({ [`GET ${PATH}`]: new ApiError(503, { title: 'Down', status: 503 }) });
    expect(screen.getByText("We couldn't load this assignment")).toBeVisible();
    answerWith({ ...MEMBER, [`GET ${PATH}`]: makeAssignmentDetail() });
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('heading', { level: 1, name: '3-day meal timing log' }),
    ).toBeVisible();
  });

  it('sends someone outside the program to coaching', async () => {
    answerWith({ 'GET /coaching/me': makeMe({ hold: null }) });
    renderWithClient(<AssignmentScreen week={3} />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/learn/coaching'));
  });
});
