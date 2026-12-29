import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { COURSES_IN_PROGRESS, NO_COURSES } from '@/features/learning/test-data';
import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { NO_NOTES, notesAnswers, notesStore } from '../test-data';
import { HomeNotesCard } from './HomeNotesCard';

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: jest.fn() }) }));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const NOW = new Date(2026, 10, 23, 9, 0);

function answerWith(answers: Record<string, unknown>) {
  jest.mocked(api).mockImplementation(async (path) => {
    if (!(path in answers)) throw new ApiError(404, { code: 'not_found' });
    return answers[path];
  });
}

const WITH_NOTES = { ...notesAnswers(notesStore(NOW)), '/courses/mine': COURSES_IN_PROGRESS };
const card = () => screen.findByRole('region', { name: 'Your notes' });

describe('HomeNotesCard', () => {
  beforeEach(() => {
    jest.useFakeTimers({ now: NOW, advanceTimers: true });
    answerWith(WITH_NOTES);
  });

  afterEach(() => jest.useRealTimers());

  it('shows the newest note from each place, after a skeleton (MN·06)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    renderWithClient(<HomeNotesCard />);
    expect(screen.getByRole('status', { name: 'Loading your notes' })).toBeInTheDocument();

    const notes = within(await card());
    expect(notes.getByText('10 notes added')).toBeVisible();
    expect(notes.getAllByRole('listitem')).toHaveLength(3);
    expect(notes.getByRole('link', { name: /^Go to 0:42/ })).toBeVisible();
    expect(notes.getByRole('link', { name: /^Open note ?: Next time/ })).toHaveAttribute(
      'href',
      '/notes?note=v-3',
    );
    expect(notes.getByText('Live class · Week 6: Sleep and stress')).toBeVisible();
    expect(notes.getByRole('link', { name: 'See all notes' })).toHaveAttribute('href', '/notes');

    await user.click(notes.getByRole('button', { name: 'New note' }));
    await user.click(
      within(screen.getByRole('dialog', { name: 'New note' })).getByRole('button', {
        name: 'Cancel',
      }),
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('explains notes to someone without any (MN·07)', async () => {
    answerWith({ ...notesAnswers(NO_NOTES), '/courses/mine': NO_COURSES });
    renderWithClient(<HomeNotesCard isNewMember />);

    const empty = within(await card());
    expect(empty.getByText(/^No notes yet\./)).toBeVisible();
    expect(empty.getByRole('link', { name: 'How notes work' })).toHaveAttribute('href', '/notes');
  });

  it('leaves out the count when some are missing, and the card when none load', async () => {
    answerWith({ ...WITH_NOTES, '/coaching/notes': undefined });
    const view = renderWithClient(<HomeNotesCard />);
    expect(within(await card()).queryByText(/notes added/)).not.toBeInTheDocument();
    view.unmount();

    answerWith({});
    renderWithClient(<HomeNotesCard />);
    await waitFor(() =>
      expect(screen.queryByRole('status', { name: 'Loading your notes' })).not.toBeInTheDocument(),
    );
    expect(screen.queryByRole('region', { name: 'Your notes' })).not.toBeInTheDocument();
  });
});
