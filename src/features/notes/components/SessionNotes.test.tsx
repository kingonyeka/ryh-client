import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { NO_NOTES, notesAnswers, notesStore, type NotesStore } from '../test-data';
import type { SessionTarget } from '../types';
import { SessionNotes } from './SessionNotes';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn() }),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const VISIT: SessionTarget = { kind: 'consultation', bookingId: 'bk-past' };
const CLASS: SessionTarget = { kind: 'class', sessionId: 'ses-6' };

type Answers = Record<string, unknown>;

/** `METHOD /path` or, for reads, `/path`; an Error is thrown. */
function answerWith(store: NotesStore, extra: Answers = {}) {
  const answers: Answers = { ...notesAnswers(store), ...extra };
  mockApi.mockImplementation(async (path, options) => {
    const answer = answers[options?.method ? `${options.method} ${path}` : path];
    if (answer === undefined) throw new ApiError(404, { code: 'not_found' });
    if (answer instanceof Error) throw answer;
    return answer;
  });
}

const box = () => screen.getByRole('textbox', { name: 'Add a note' });
const rows = async () =>
  within(await screen.findByRole('list', { name: 'Your notes' })).getAllByRole('listitem');

/** A recording: `seek` moves its time, as the player does. */
function Recording({ start = 0 }: { start?: number }) {
  const [time, seek] = useState(start);
  return (
    <>
      <p>Playing at {time}</p>
      <button type="button" onClick={() => seek(time + 30)}>
        Play on
      </button>
      <SessionNotes target={CLASS} video={{ time, seek }} />
    </>
  );
}

beforeEach(() => {
  mockApi.mockReset();
  answerWith(notesStore(new Date()));
});

describe('SessionNotes', () => {
  it('shows only the notes from this consultation, and saves a new one to it', async () => {
    const user = userEvent.setup();
    answerWith(notesStore(new Date()), { 'POST /notes': {} });
    renderWithClient(<SessionNotes target={VISIT} />);
    expect(screen.getByRole('status', { name: 'Loading your notes' })).toBeInTheDocument();

    const list = await rows();
    expect(list).toHaveLength(3);
    expect(list[0]).toHaveTextContent('Next time: ask about sleep.');
    expect(screen.queryByRole('button', { name: /Play from/ })).not.toBeInTheDocument();
    expect(screen.getByText('Only you can see your notes')).toBeVisible();

    await user.type(box(), '  Ask about coffee ');
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(box()).toHaveValue(''));
    expect(mockApi).toHaveBeenCalledWith('/notes', {
      method: 'POST',
      body: { body: 'Ask about coffee', bookingId: 'bk-past' },
    });
  });

  it("saves a class note without a time while it's live", async () => {
    const user = userEvent.setup();
    answerWith(NO_NOTES, { 'POST /coaching/sessions/ses-6/notes': {} });
    renderWithClient(<SessionNotes target={CLASS} />);

    expect(await screen.findByText(/No notes yet/)).toBeVisible();
    await user.type(box(), 'Breathe');
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(box()).toHaveValue(''));
    expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-6/notes', {
      method: 'POST',
      body: { body: 'Breathe' },
    });
  });

  it('saves the moment they started writing, and plays a note from its own', async () => {
    const user = userEvent.setup();
    answerWith(notesStore(new Date()), { 'POST /coaching/sessions/ses-6/notes': {} });
    renderWithClient(<Recording start={60} />);

    const list = await rows();
    expect(list[0]).toHaveTextContent('Box breathing');
    expect(list[1]).toHaveTextContent('Phone out of the bedroom');

    await user.type(box(), 'S');
    await user.click(screen.getByRole('button', { name: 'Play on' }));
    await user.type(box(), 'leep');
    expect(screen.getByText('1:00')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    await waitFor(() => expect(box()).toHaveValue(''));
    expect(mockApi).toHaveBeenCalledWith('/coaching/sessions/ses-6/notes', {
      method: 'POST',
      body: { body: 'Sleep', at: 60 },
    });
    expect(screen.getByText('1:30')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Play from 34:10' }));
    expect(screen.getByText('Playing at 2050')).toBeVisible();
  });

  it('edits and deletes a note, asking first', async () => {
    const user = userEvent.setup();
    answerWith(notesStore(new Date()), {
      'PATCH /notes/v-2': {},
      'DELETE /notes/v-2': { deleted: true },
    });
    renderWithClient(<SessionNotes target={VISIT} />);

    await user.click(
      await screen.findByRole('button', { name: 'Edit note: Keep the after-meal walk.' }),
    );
    const edit = screen.getByRole('textbox', { name: 'Edit note' });
    await user.clear(edit);
    await user.type(edit, 'Walk after dinner');
    await user.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(edit).not.toBeInTheDocument());
    expect(mockApi).toHaveBeenCalledWith('/notes/v-2', {
      method: 'PATCH',
      body: { body: 'Walk after dinner' },
    });

    await user.click(screen.getByRole('button', { name: /^Edit note: Keep/ }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    const dialog = screen.getByRole('dialog', { name: 'Delete this note?' });
    await user.click(within(dialog).getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('Note deleted')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/notes/v-2', { method: 'DELETE' });
  });

  it("keeps the text when saving or changing a note doesn't work", async () => {
    const user = userEvent.setup();
    renderWithClient(<SessionNotes target={VISIT} />);

    await user.type(box(), 'Ask about coffee');
    await user.click(screen.getByRole('button', { name: 'Save note' }));
    expect(await screen.findByText("Your note wasn't saved")).toBeVisible();
    expect(box()).toHaveValue('Ask about coffee');
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(box()).toHaveValue('');

    await user.click(await screen.findByRole('button', { name: /^Edit note: Keep/ }));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(await screen.findByText("Your change wasn't saved")).toBeVisible();
    expect(screen.getByRole('textbox', { name: 'Edit note' })).toHaveValue(
      'Keep the after-meal walk.',
    );
  });

  it('can still be written in when the list fails, and loads it again', async () => {
    const user = userEvent.setup();
    answerWith(NO_NOTES, { '/notes': new ApiError(503, { code: 'unavailable' }) });
    renderWithClient(<SessionNotes target={VISIT} />);

    expect(await screen.findByText("We couldn't load your notes")).toBeVisible();
    expect(box()).toBeEnabled();
    answerWith(notesStore(new Date()));
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await rows()).toHaveLength(3);
  });

  it('saves a half-written note when the call ends', async () => {
    const user = userEvent.setup();
    answerWith(NO_NOTES, { 'POST /notes': {} });
    function Call() {
      const [isOver, setIsOver] = useState(false);
      return isOver ? (
        <p>Call ended</p>
      ) : (
        <>
          <button type="button" onClick={() => setIsOver(true)}>
            End
          </button>
          <SessionNotes target={VISIT} />
        </>
      );
    }
    renderWithClient(<Call />);
    await user.type(box(), 'Repeat the blood test');
    await user.click(screen.getByRole('button', { name: 'End' }));

    expect(await screen.findByText('Your note was saved')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/notes', {
      method: 'POST',
      body: { body: 'Repeat the blood test', bookingId: 'bk-past' },
    });
  });

  it('saves nothing on leaving when nothing was written', async () => {
    const { unmount } = renderWithClient(<SessionNotes target={VISIT} />);
    await rows();
    unmount();
    expect(mockApi.mock.calls.filter(([, options]) => options?.method === 'POST')).toEqual([]);
  });
});
