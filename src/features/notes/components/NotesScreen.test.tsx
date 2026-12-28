import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type * as React from 'react';

import { makeMemberBooking } from '@/features/consultations/test-data';
import { makeMe, makeSession } from '@/features/enrollment/test-data';
import { COURSES_IN_PROGRESS, makeCourseDetail, NO_COURSES } from '@/features/learning/test-data';
import { makeReportSummary } from '@/features/reports/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { NO_NOTES, NOTES_COURSE, notesAnswers, notesStore, type NotesStore } from '../test-data';
import { NotesScreen } from './NotesScreen';

// The address, as the router keeps it: a change shows on the page.
let mockSearch = '';
const mockListeners = new Set<() => void>();
const mockPush = jest.fn();
const mockReplace = jest.fn((url: string) => {
  // Going to another page (log in) leaves this one as it was.
  if (!url.startsWith('/notes')) return;
  mockSearch = url.split('?')[1] ?? '';
  mockListeners.forEach((listener) => listener());
});
jest.mock('next/navigation', () => {
  const { useMemo, useSyncExternalStore } = jest.requireActual<typeof React>('react');
  return {
    useRouter: () => ({ push: mockPush, replace: mockReplace }),
    usePathname: () => '/notes',
    useSearchParams: () => {
      const search = useSyncExternalStore(
        (listener) => {
          mockListeners.add(listener);
          return () => mockListeners.delete(listener);
        },
        () => mockSearch,
      );
      return useMemo(() => new URLSearchParams(search), [search]);
    },
  };
});
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('@/lib/save-file', () => ({ saveFile: jest.fn() }));

const mockApi = jest.mocked(api);
/** Monday, mid-morning in whatever zone the tests run. */
const NOW = new Date(2026, 10, 23, 9, 0);
const DAY_MS = 24 * 60 * 60_000;
const daysFromNow = (days: number) => new Date(NOW.getTime() + days * DAY_MS).toISOString();

const PAST_VISIT = makeMemberBooking({
  id: 'bk-past',
  startsAt: daysFromNow(-4),
  visit: { state: 'completed' },
});

type Answers = Record<string, unknown>;

/** `METHOD /path` or, for reads, `/path`. A function runs with the body; an Error is thrown. */
function answerWith(store: NotesStore, extra: Answers = {}) {
  const answers: Answers = {
    ...notesAnswers(store),
    '/courses/mine': COURSES_IN_PROGRESS,
    [`/courses/${NOTES_COURSE}`]: makeCourseDetail(),
    '/bookings': { upcoming: [], past: [PAST_VISIT] },
    '/coaching/me': makeMe({ hold: null }),
    '/reports': { reports: [makeReportSummary({ publishedAt: daysFromNow(-4) })] },
    '/consultations/availability': {
      timeZone: 'America/New_York',
      zoneLabel: 'ET',
      from: '2026-11-23',
      to: '2026-11-29',
      nextAvailable: daysFromNow(3),
      days: [],
    },
    ...extra,
  };
  mockApi.mockImplementation(async (path, options) => {
    const method = options?.method ?? 'GET';
    const base = path.split('?')[0] ?? path;
    const answer = method === 'GET' ? answers[base] : answers[`${method} ${base}`];
    if (answer === undefined) throw new ApiError(404, { code: 'not_found' });
    if (answer instanceof Error) throw answer;
    return typeof answer === 'function' ? answer(options?.body) : answer;
  });
}

const setup = () => userEvent.setup({ advanceTimers: jest.advanceTimersByTime });

async function renderNotes(search = '') {
  mockSearch = search;
  renderWithClient(<NotesScreen />);
  await waitFor(() =>
    expect(screen.queryByRole('status', { name: 'Loading your notes' })).not.toBeInTheDocument(),
  );
}

const card = (name: string) => screen.getByRole('region', { name });
const COURSE = 'Complete Metabolic Reset Course';
const VISIT = 'Fit Consultation with Dr. Dieter';
const requests = (method: string) =>
  mockApi.mock.calls.filter(([, options]) => options?.method === method);

describe('NotesScreen', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    jest.clearAllMocks();
    mockListeners.clear();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answerWith(notesStore(NOW));
  });

  afterEach(() => jest.useRealTimers());

  describe('the list', () => {
    it('shows a skeleton, then every note by course, consultation and class (MN·01)', async () => {
      mockSearch = '';
      renderWithClient(<NotesScreen />);
      expect(screen.getByRole('status', { name: 'Loading your notes' })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'New note' })).toBeDisabled();

      expect(await screen.findByRole('button', { name: 'All · 10' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(screen.getByText('Showing newest first')).toBeVisible();
      const course = within(card(COURSE));
      expect(course.getByText('Course · 5 notes · last added today')).toBeVisible();
      expect(course.getAllByRole('listitem')).toHaveLength(3);
      expect(course.getByRole('link', { name: /^Go to 0:42/ })).toHaveAttribute(
        'href',
        `/learn/${NOTES_COURSE}/lessons/lesson-62?t=42`,
      );
      expect(course.getByRole('link', { name: /^Open course/ })).toHaveAttribute(
        'href',
        `/learn/${NOTES_COURSE}`,
      );
      expect(within(card(VISIT)).getByRole('link', { name: /^Read summary/ })).toHaveAttribute(
        'href',
        '/reports/rep-1',
      );
      const session = within(card('12-Week Metabolic Reset · Live class'));
      expect(session.getByRole('link', { name: /^Watch recording/ })).toHaveAttribute(
        'href',
        '/learn/coaching/replays/ses-6',
      );
      expect(session.getByRole('link', { name: /^Go to 34:10/ })).toBeVisible();
      expect(session.getByRole('button', { name: /^Open note/ })).toBeVisible();
      // "Just for me" is only there once something is in it.
      expect(within(card('Where your notes come from')).getAllByRole('listitem')).toHaveLength(3);
    });

    it('shows the rest of a group', async () => {
      const user = setup();
      await renderNotes();

      await user.click(screen.getByRole('button', { name: 'Show 2 more notes from this course' }));

      expect(within(card(COURSE)).getAllByRole('listitem')).toHaveLength(5);
      expect(screen.queryByRole('button', { name: /^Show 2 more/ })).not.toBeInTheDocument();
    });

    it('keeps the tab in the address (MN·02)', async () => {
      const user = setup();
      await renderNotes();

      await user.click(screen.getByRole('button', { name: 'Consultations · 3' }));
      expect(mockReplace).toHaveBeenLastCalledWith('/notes?source=consultations', {
        scroll: false,
      });
      expect(screen.getByText('3 notes from 1 consultation')).toBeVisible();
      expect(screen.queryByRole('region', { name: COURSE })).not.toBeInTheDocument();

      await user.click(screen.getByRole('button', { name: 'All · 10' }));
      expect(mockReplace).toHaveBeenLastCalledWith('/notes', { scroll: false });
    });

    it('searches without putting the words in the address, and says when nothing matches', async () => {
      const user = setup();
      await renderNotes();
      const search = screen.getByRole('searchbox', { name: 'Search your notes' });

      await user.type(search, 'box breathing');
      expect(screen.getByText('1 note matches “box breathing”')).toBeVisible();
      expect(screen.getAllByText(/^Box breathing: in for 4/)[0]).toBeVisible();

      await user.clear(search);
      await user.type(search, 'pancakes');
      expect(screen.getByText('No notes match “pancakes”')).toBeVisible();
      expect(mockReplace).not.toHaveBeenCalled();
      await user.click(screen.getByRole('button', { name: 'Clear search' }));
      expect(screen.getByText('Showing newest first')).toBeVisible();
    });

    it('sorts oldest first', async () => {
      const user = setup();
      await renderNotes('source=courses');

      await user.selectOptions(screen.getByRole('combobox', { name: 'Order' }), 'Oldest first');

      expect(within(card(COURSE)).getAllByRole('listitem')[0]).toHaveTextContent(
        'Walking counts as movement.',
      );
      await user.selectOptions(screen.getByRole('combobox', { name: 'Order' }), 'Newest first');
      expect(within(card(COURSE)).getAllByRole('listitem')[0]).toHaveTextContent(/^0:42/);
    });

    it('says when a tab has nothing yet', async () => {
      answerWith({ ...notesStore(NOW), classes: { classes: [] } });
      await renderNotes('source=classes');
      expect(screen.getByText('No notes from your coaching classes yet.')).toBeVisible();
    });

    it('downloads everything as a text file', async () => {
      const user = setup();
      await renderNotes('source=consultations');

      await user.click(screen.getByRole('button', { name: 'Download all' }));

      expect(saveFile).toHaveBeenCalledWith(expect.any(Blob), 'my-notes.txt');
    });

    it('points to the last notes before the next consultation (MN·04)', async () => {
      const user = setup();
      answerWith(notesStore(NOW), {
        '/bookings': {
          upcoming: [makeMemberBooking({ startsAt: daysFromNow(3) })],
          past: [PAST_VISIT],
        },
      });
      await renderNotes();

      const next = await screen.findByRole('region', { name: /^Thu 26 Nov · 9:00 AM/ });
      await user.click(within(next).getByRole('button', { name: 'Review last notes' }));

      expect(screen.getByRole('button', { name: 'Consultations · 3' })).toHaveAttribute(
        'aria-pressed',
        'true',
      );
      expect(screen.getByRole('heading', { name: VISIT })).toHaveFocus();
    });
  });

  describe('nothing to show', () => {
    it('explains how to start (MN·05)', async () => {
      const user = setup();
      answerWith(NO_NOTES);
      await renderNotes();

      expect(screen.getByRole('heading', { name: 'No notes yet' })).toBeVisible();
      expect(screen.getByRole('button', { name: 'Download all' })).toBeDisabled();
      expect(screen.getByRole('searchbox')).toBeDisabled();
      expect(screen.getByRole('link', { name: 'Resume your course' })).toHaveAttribute(
        'href',
        `/learn/${NOTES_COURSE}/lessons/lesson-62`,
      );
      await user.click(within(card('No notes yet')).getByRole('button', { name: 'New note' }));
      expect(screen.getByRole('dialog', { name: 'New note' })).toBeVisible();
    });

    it('offers the courses to someone without one', async () => {
      answerWith(NO_NOTES, { '/courses/mine': NO_COURSES });
      await renderNotes();
      expect(screen.getByRole('link', { name: 'Browse courses' })).toHaveAttribute(
        'href',
        '/learn',
      );
    });

    it('shows what did load, and tries the rest again', async () => {
      const user = setup();
      answerWith(notesStore(NOW), { '/coaching/notes': new ApiError(500, {}) });
      await renderNotes();

      const alert = screen.getByRole('alert');
      expect(alert).toHaveTextContent("Some of your notes didn't load");
      expect(screen.getByRole('button', { name: 'All · 8' })).toBeVisible();

      answerWith(notesStore(NOW));
      await user.click(within(alert).getByRole('button', { name: 'Try again' }));
      expect(await screen.findByRole('button', { name: 'All · 10' })).toBeVisible();
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it("doesn't call it empty when nothing loads", async () => {
      mockApi.mockRejectedValue(new ApiError(500, {}));
      await renderNotes();
      expect(screen.getByRole('alert')).toHaveTextContent("We couldn't load your notes");
      expect(screen.queryByText('No notes yet')).not.toBeInTheDocument();
    });

    it('offers to try again when the account cannot load', async () => {
      const user = setup();
      jest.mocked(getCurrentAccount).mockRejectedValue(new ApiError(500, {}));
      renderWithClient(<NotesScreen />);
      expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your account");

      jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
      await user.click(screen.getByRole('button', { name: 'Try again' }));
      expect(await screen.findByRole('button', { name: 'All · 10' })).toBeVisible();
    });

    it('sends signed-out visitors to log in, and back to the same note', async () => {
      jest.mocked(getCurrentAccount).mockResolvedValue(null);
      mockSearch = 'note=v-1';
      renderWithClient(<NotesScreen />);
      await waitFor(() =>
        expect(mockReplace).toHaveBeenCalledWith(
          expect.stringContaining(encodeURIComponent('/notes?note=v-1')),
        ),
      );
      expect(mockApi).not.toHaveBeenCalled();
    });
  });

  describe('an open note (MN·03)', () => {
    const drawer = () => screen.getByRole('dialog', { name: 'Consultation note' });

    it('opens from the row, saves a change and closes', async () => {
      const user = setup();
      const save = jest.fn(() => ({}));
      answerWith(notesStore(NOW), { 'PATCH /notes/v-1': save });
      await renderNotes('source=consultations');

      await user.click(screen.getByRole('button', { name: /^Open note ?: Repeat the A1c/ }));
      expect(mockReplace).toHaveBeenLastCalledWith('/notes?source=consultations&note=v-1', {
        scroll: false,
      });
      const panel = within(drawer());
      expect(panel.getByText(/^Thu 19 Nov · 9:00 AM.* · 45 min video call$/)).toBeVisible();
      expect(
        panel.getByText(/^Only you can see your notes · Written during the call/),
      ).toBeVisible();
      expect(panel.getByRole('button', { name: 'Save changes' })).toBeDisabled();

      const field = panel.getByRole('textbox', { name: 'Your note' });
      await user.clear(field);
      await user.type(field, ' Repeat the test in January. ');
      await user.click(panel.getByRole('button', { name: 'Save changes' }));

      expect(await screen.findByText('Note saved')).toBeVisible();
      expect(save).toHaveBeenCalledWith({ body: 'Repeat the test in January.' });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('links to the summary, the other notes and a follow-up', async () => {
      const user = setup();
      await renderNotes('note=v-1');
      const panel = within(drawer());

      expect(await panel.findByRole('link', { name: /Sent to you on 19 Nov/ })).toHaveAttribute(
        'href',
        '/reports/rep-1',
      );
      expect(
        await panel.findByRole('link', { name: /Book a follow-up.*Next free time: Thu 26 Nov/ }),
      ).toHaveAttribute('href', '/book?only=consultations');

      await user.click(panel.getByRole('button', { name: /^2 more notes from this call/ }));
      expect(mockSearch).toBe('source=consultations');
      expect(screen.getByRole('heading', { name: VISIT })).toHaveFocus();
    });

    it('asks before losing what was typed, for Esc, Cancel and links', async () => {
      const user = setup();
      await renderNotes('note=v-1');
      const field = within(drawer()).getByRole('textbox', { name: 'Your note' });
      await user.type(field, ' And iron.');

      // Esc: the browser asks the dialog first with "cancel".
      fireEvent(drawer(), new Event('cancel', { cancelable: true }));
      const ask = () => screen.getByRole('dialog', { name: 'Discard what you wrote?' });
      await user.click(within(ask()).getByRole('button', { name: 'Keep writing' }));
      expect(field).toHaveValue('Repeat the A1c blood test in 8 weeks. And iron.');

      await user.click(within(drawer()).getByRole('link', { name: /Book a follow-up/ }));
      await user.click(within(ask()).getByRole('button', { name: 'Discard' }));
      expect(mockPush).toHaveBeenCalledWith('/book?only=consultations');

      await user.type(field, ' And zinc.');
      await user.click(within(drawer()).getByRole('button', { name: 'Cancel' }));
      await user.click(within(ask()).getByRole('button', { name: 'Discard' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(mockSearch).toBe('');
    });

    it('keeps the text when saving fails', async () => {
      const user = setup();
      answerWith(notesStore(NOW), { 'PATCH /notes/v-1': new ApiError(500, {}) });
      await renderNotes('note=v-1');
      const field = within(drawer()).getByRole('textbox', { name: 'Your note' });
      await user.type(field, ' And iron.');
      await user.click(within(drawer()).getByRole('button', { name: 'Save changes' }));

      expect(await screen.findByText("Your change wasn't saved")).toBeVisible();
      expect(field).toHaveValue('Repeat the A1c blood test in 8 weeks. And iron.');
    });

    it('deletes after asking', async () => {
      const user = setup();
      const remove = jest.fn(() => ({ deleted: true }));
      answerWith(notesStore(NOW), { 'DELETE /notes/v-1': remove });
      await renderNotes('note=v-1');

      await user.click(within(drawer()).getByRole('button', { name: 'Delete' }));
      const ask = screen.getByRole('dialog', { name: 'Delete this note?' });
      await user.click(within(ask).getByRole('button', { name: 'Delete' }));

      expect(await screen.findByText('Note deleted')).toBeVisible();
      expect(remove).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('opens lesson and class notes too, with the way back to the video', async () => {
      const user = setup();
      await renderNotes('note=c-1');
      const lesson = within(screen.getByRole('dialog', { name: 'Lesson note' }));
      expect(lesson.getByText('The 10-minute walk after meals · at 0:42')).toBeVisible();
      expect(lesson.getByRole('link', { name: /Open the lesson/ })).toHaveAttribute(
        'href',
        `/learn/${NOTES_COURSE}/lessons/lesson-62?t=42`,
      );
      await user.click(lesson.getByRole('button', { name: 'Close' }));

      act(() => mockReplace('/notes?note=k-2'));
      const session = within(screen.getByRole('dialog', { name: 'Class note' }));
      expect(session.getByRole('link', { name: /Watch the recording/ })).toHaveAttribute(
        'href',
        '/learn/coaching/replays/ses-6',
      );
    });

    it('says so when the note is gone', async () => {
      await renderNotes('note=gone');
      expect(screen.getByText("That note isn't here any more")).toBeVisible();
    });
  });

  describe("a note's menu", () => {
    async function openMenu(user: ReturnType<typeof setup>, name: RegExp) {
      await user.click(screen.getByRole('button', { name }));
      return within(screen.getByRole('menu'));
    }

    it('edits a lesson note and a class note where they are kept', async () => {
      const user = setup();
      answerWith(notesStore(NOW), {
        'PATCH /courses/notes/c-1': { ...notesStore(NOW).course[0], body: 'Walk soon after.' },
        'PATCH /coaching/notes/k-1': {},
      });
      await renderNotes();

      for (const [name, title, path] of [
        [/^More options for “Walk within/, 'Lesson note', '/courses/notes/c-1'],
        [/^More options for “Box breathing/, 'Class note', '/coaching/notes/k-1'],
      ] as const) {
        const menu = await openMenu(user, name);
        await user.click(menu.getByRole('menuitem', { name: 'Edit' }));
        const panel = within(screen.getByRole('dialog', { name: title }));
        await user.type(panel.getByRole('textbox', { name: 'Your note' }), '!');
        await user.click(panel.getByRole('button', { name: 'Save changes' }));
        await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
        expect(requests('PATCH').at(-1)?.[0]).toBe(path);
      }
    });

    it('deletes, treats one that is already gone as deleted, and says when it fails', async () => {
      const user = setup();
      answerWith(notesStore(NOW), { 'DELETE /courses/notes/c-1': new ApiError(500, {}) });
      await renderNotes();

      const menu = await openMenu(user, /^More options for “Walk within/);
      await user.click(menu.getByRole('menuitem', { name: 'Delete' }));
      const ask = () => within(screen.getByRole('dialog', { name: 'Delete this note?' }));
      await user.click(ask().getByRole('button', { name: 'Delete' }));
      expect(await screen.findByText("Your note wasn't deleted")).toBeVisible();
      await user.click(ask().getByRole('button', { name: 'Keep it' }));

      // Not in the answers: the API says 404.
      const other = await openMenu(user, /^More options for “Phone out/);
      await user.click(other.getByRole('menuitem', { name: 'Delete' }));
      await user.click(ask().getByRole('button', { name: 'Delete' }));
      expect(await screen.findByText('Note deleted')).toBeVisible();
      expect(requests('DELETE').at(-1)?.[0]).toBe('/coaching/notes/k-2');
    });
  });

  describe('a new note (MN·04)', () => {
    async function openDialog(user: ReturnType<typeof setup>) {
      await user.click(screen.getByRole('button', { name: 'New note' }));
      return within(screen.getByRole('dialog', { name: 'New note' }));
    }

    async function write(
      user: ReturnType<typeof setup>,
      dialog: ReturnType<typeof within>,
      text: string,
    ) {
      await user.type(dialog.getByRole('textbox', { name: 'Your note' }), text);
      await user.click(dialog.getByRole('button', { name: 'Save note' }));
    }

    it('saves one about the last consultation, chosen already', async () => {
      const user = setup();
      const add = jest.fn(() => ({}));
      answerWith(notesStore(NOW), {
        'POST /notes': add,
        '/bookings': {
          upcoming: [makeMemberBooking({ startsAt: daysFromNow(3) })],
          past: [PAST_VISIT, makeMemberBooking({ id: 'bk-off', status: 'cancelled' })],
        },
      });
      await renderNotes();
      const dialog = await openDialog(user);

      const select = await dialog.findByRole('combobox', { name: 'Which consultation?' });
      expect(select).toHaveDisplayValue('Fit Consultation with Dr. Dieter · Thu 19 Nov');
      expect(within(select).getAllByRole('option')).toHaveLength(2);
      expect(dialog.getByRole('button', { name: 'Save note' })).toBeDisabled();
      expect(dialog.queryByRole('button', { name: 'Coaching class' })).not.toBeInTheDocument();
      await write(user, dialog, 'Is it OK to walk before breakfast?');

      expect(await screen.findByText('Note saved')).toBeVisible();
      expect(add).toHaveBeenCalledWith({
        body: 'Is it OK to walk before breakfast?',
        bookingId: 'bk-past',
      });
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('saves one just for me, which then has its own group', async () => {
      const user = setup();
      const store = notesStore(NOW);
      answerWith(store, {
        'POST /notes': (body: { body: string }) => {
          const at = NOW.toISOString();
          store.mine.personal.push({
            id: 'p-1',
            bookingId: null,
            body: body.body,
            when: null,
            createdAt: at,
            updatedAt: at,
          });
          return store.mine.personal[0];
        },
      });
      await renderNotes();
      const dialog = await openDialog(user);
      await user.click(dialog.getByRole('button', { name: 'Just for me' }));
      expect(dialog.queryByRole('combobox')).not.toBeInTheDocument();
      await write(user, dialog, 'Buy oats');

      const group = await screen.findByRole('region', { name: 'Just for me' });
      expect(within(group).getByText('Buy oats', { selector: 'p' })).toBeVisible();
      expect(screen.getByRole('button', { name: 'All · 11' })).toBeVisible();
      expect(within(card('Where your notes come from')).getByText('Just for me')).toBeVisible();
    });

    it('saves one on a lesson, without a time', async () => {
      const user = setup();
      const add = jest.fn(() => notesStore(NOW).course[0]);
      answerWith(notesStore(NOW), {
        [`POST /courses/${NOTES_COURSE}/lessons/lesson-12/notes`]: add,
      });
      await renderNotes('source=courses');
      const dialog = await openDialog(user);

      expect(await dialog.findByRole('combobox', { name: 'Which course?' })).toHaveDisplayValue(
        COURSE,
      );
      const lessons = await dialog.findByRole('combobox', { name: 'Which lesson?' });
      // Locked lessons can't have notes.
      expect(within(lessons).getAllByRole('option')).toHaveLength(2);
      await user.selectOptions(lessons, '1.2 Lesson 1.2');
      await write(user, dialog, 'My why');

      await waitFor(() => expect(add).toHaveBeenCalledWith({ body: 'My why' }));
    });

    it('saves one on a class for members of a cohort', async () => {
      const user = setup();
      const add = jest.fn(() => ({}));
      const past = { ...makeSession({ startsAt: daysFromNow(-6) }), attended: true };
      const next = {
        ...makeSession({ id: 'ses-7', week: 7, startsAt: daysFromNow(1) }),
        attended: false,
      };
      answerWith(notesStore(NOW), {
        '/coaching/me': makeMe({ hold: null, currentEnrolmentId: 'enr-1' }),
        '/coaching/enrolments/enr-1/schedule': {
          timeZone: 'America/New_York',
          schedule: null,
          sessions: [past, next],
        },
        'POST /coaching/sessions/ses-7/notes': add,
      });
      await renderNotes('source=classes');
      const dialog = await openDialog(user);

      const select = await dialog.findByRole('combobox', { name: 'Which class?' });
      expect(select).toHaveDisplayValue('Week 6: Movement that fits your life · Tue 17 Nov');
      await user.selectOptions(select, 'ses-7');
      await write(user, dialog, 'Ask about stretching');

      await waitFor(() => expect(add).toHaveBeenCalledWith({ body: 'Ask about stretching' }));
    });

    it('starts with "Just for me" without a consultation, and explains empty lists', async () => {
      const user = setup();
      answerWith(notesStore(NOW), {
        '/bookings': { upcoming: [], past: [] },
      });
      await renderNotes();
      const dialog = await openDialog(user);
      await waitFor(() =>
        expect(dialog.getByRole('button', { name: 'Just for me' })).toHaveAttribute(
          'aria-pressed',
          'true',
        ),
      );

      await user.click(dialog.getByRole('button', { name: 'Consultation' }));
      expect(dialog.getByText(/You don't have any consultations yet/)).toBeVisible();
      await user.type(dialog.getByRole('textbox', { name: 'Your note' }), 'Hello');
      expect(dialog.getByRole('button', { name: 'Save note' })).toBeDisabled();
    });

    it('offers to load a list again', async () => {
      const user = setup();
      answerWith(notesStore(NOW), { '/bookings': new ApiError(500, {}) });
      await renderNotes('source=consultations');
      const dialog = await openDialog(user);
      expect(await dialog.findByText(/We couldn't load this list/)).toBeVisible();

      answerWith(notesStore(NOW));
      await user.click(dialog.getByRole('button', { name: 'Try again' }));
      expect(await dialog.findByRole('combobox', { name: 'Which consultation?' })).toBeVisible();
    });

    it('keeps the text when saving fails, and asks before closing', async () => {
      const user = setup();
      answerWith(notesStore(NOW), { 'POST /notes': new ApiError(500, {}) });
      await renderNotes();
      const dialog = await openDialog(user);
      await dialog.findByRole('combobox', { name: 'Which consultation?' });
      await write(user, dialog, 'Sleep more');

      expect(await screen.findByText("Your note wasn't saved")).toBeVisible();
      expect(dialog.getByRole('textbox', { name: 'Your note' })).toHaveValue('Sleep more');

      await user.click(dialog.getByRole('button', { name: 'Cancel' }));
      const ask = within(screen.getByRole('dialog', { name: 'Discard what you wrote?' }));
      await user.click(ask.getByRole('button', { name: 'Keep writing' }));
      expect(dialog.getByRole('textbox', { name: 'Your note' })).toHaveValue('Sleep more');
      await user.click(dialog.getByRole('button', { name: 'Close' }));
      await user.click(ask.getByRole('button', { name: 'Discard' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

      // Nothing typed: closes at once, and the old text is gone.
      const again = await openDialog(user);
      expect(again.getByRole('textbox', { name: 'Your note' })).toHaveValue('');
      await user.click(again.getByRole('button', { name: 'Cancel' }));
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('stops a lesson note that is longer than the API takes', async () => {
      const user = setup();
      await renderNotes('source=courses');
      const dialog = await openDialog(user);
      await dialog.findByRole('combobox', { name: 'Which lesson?' });
      fireEvent.change(dialog.getByRole('textbox', { name: 'Your note' }), {
        target: { value: 'a'.repeat(2001) },
      });
      expect(dialog.getByText('Notes on a lesson can be up to 2,000 characters.')).toBeVisible();
      expect(dialog.getByRole('button', { name: 'Save note' })).toBeDisabled();
    });
  });
});
