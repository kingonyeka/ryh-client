import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, apiBlob, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { saveFile } from '@/lib/save-file';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { weightEntries } from '../test-data';
import { EntriesScreen } from './EntriesScreen';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: jest.fn(), back: jest.fn() }),
  usePathname: () => '/progress/weight/entries',
  useSearchParams: () => new URLSearchParams(),
}));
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
const NOW = new Date(2027, 0, 5, 9, 2);
const ENTRIES = weightEntries(NOW);
const THREE_MONTHS = '/weight/entries?from=2026-10-05';

type Handler = (path: string, options?: { method?: string; body?: unknown }) => unknown;

function answerWith(handler: Handler) {
  mockApi.mockImplementation(async (path, options) => handler(path, options));
}

const listOnly: Handler = (path) => {
  if (path.startsWith('/weight/entries')) return { entries: ENTRIES };
  throw new ApiError(404, { code: 'not_found' });
};

async function openFirstEdit(user: ReturnType<typeof userEvent.setup>) {
  renderWithClient(<EntriesScreen />);
  const rows = await screen.findAllByRole('button', { name: /^Edit the entry of/ });
  await user.click(rows[0] as HTMLElement);
  return within(await screen.findByRole('dialog'));
}

describe('EntriesScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    window.localStorage.clear();
    jest.useFakeTimers({
      now: NOW,
      doNotFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'queueMicrotask'],
    });
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    answerWith(listOnly);
  });

  afterEach(() => jest.useRealTimers());

  it('lists the last 3 months of weigh-ins, shared with Dr. Dieter (WJ·05)', async () => {
    renderWithClient(<EntriesScreen />);

    expect(screen.getByRole('link', { name: 'Back to My weight journey' })).toHaveAttribute(
      'href',
      '/progress/weight',
    );
    expect(screen.getByRole('status', { name: 'Loading your entries' })).toBeInTheDocument();
    const table = await screen.findByRole('table');
    expect(mockApi).toHaveBeenCalledWith(THREE_MONTHS);
    expect(screen.getByText(/^8 entries since .* · 5\.6 kg down$/)).toBeVisible();
    expect(screen.getByText('Shared with Dr. Dieter')).toBeVisible();

    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(ENTRIES.length + 1);
    // "New low" on the newest only, as drawn; "Start" on the first ever.
    expect(within(table).getAllByText('New low')).toHaveLength(1);
    expect(rows[1]).toHaveTextContent('98.6 kg');
    expect(rows[1]).toHaveTextContent('−1.0 kg');
    expect(rows[1]).toHaveTextContent('Note: Back to my usual routine.');
    expect(rows.at(-1)).toHaveTextContent('104.2 kgStart');
    expect(screen.getByText('Showing 8 of 8')).toBeVisible();
  });

  it('changes the range, and offers all time when a range is empty', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith((path) => {
      if (path === '/weight/entries?from=2026-12-05') return { entries: [] };
      return listOnly(path);
    });
    renderWithClient(<EntriesScreen />);
    await screen.findByRole('table');

    await user.selectOptions(screen.getByLabelText('Show'), 'Last month');
    expect(await screen.findByText('No weigh-ins in this range')).toBeVisible();
    expect(screen.getByRole('button', { name: /Download CSV/ })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Show all time' }));
    await screen.findByRole('table');
    expect(mockApi).toHaveBeenLastCalledWith('/weight/entries');
  });

  it('downloads the range as CSV, and says when it fails', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const blob = new Blob(['Date'], { type: 'text/csv' });
    jest.mocked(apiBlob).mockResolvedValueOnce({ blob, filename: 'my-weight.csv' });
    renderWithClient(<EntriesScreen />);
    await screen.findByRole('table');

    await user.click(screen.getByRole('button', { name: /Download CSV/ }));
    await waitFor(() => expect(saveFile).toHaveBeenCalledWith(blob, 'my-weight.csv'));
    expect(apiBlob).toHaveBeenCalledWith('/weight/entries.csv?from=2026-10-05');

    jest.mocked(apiBlob).mockRejectedValueOnce(new Error('offline'));
    await user.click(screen.getByRole('button', { name: /Download CSV/ }));
    expect(await screen.findByText("We couldn't download your entries")).toBeVisible();
  });

  it('edits an entry: every field, emptied ones as null (WJ·06)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith((path, options) => {
      if (options?.method === 'PATCH')
        return { entry: ENTRIES[0], lostKg: 6, toGoalKg: 14, streakWeeks: 6 };
      return listOnly(path);
    });
    const drawer = await openFirstEdit(user);

    expect(drawer.getByText('Edit entry')).toBeVisible();
    expect(drawer.getByText(/^Logged .* at .* · not edited before$/)).toBeVisible();
    const weight = drawer.getByLabelText('Weight in kg');
    expect(weight).toHaveValue('98.6');
    await user.clear(weight);
    await user.type(weight, '98.2');
    await user.clear(drawer.getByRole('textbox', { name: 'Note, optional' }));
    await user.click(drawer.getByRole('button', { name: 'Save changes' }));

    expect(await screen.findByText('Entry updated')).toBeVisible();
    const patch = mockApi.mock.calls.find(([, options]) => options?.method === 'PATCH');
    expect(patch?.[0]).toBe('/weight/entries/entry-8');
    expect(patch?.[1]?.body).toEqual(
      expect.objectContaining({ weightKg: 98.2, note: null, waistCm: null }),
    );
  });

  it('deletes an entry after asking once', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith((path, options) => (options?.method === 'DELETE' ? undefined : listOnly(path)));
    const drawer = await openFirstEdit(user);

    await user.click(drawer.getByRole('button', { name: 'Delete entry' }));
    expect(drawer.getByText('Delete this entry?')).toBeVisible();
    await user.click(drawer.getByRole('button', { name: 'Keep it' }));
    await user.click(drawer.getByRole('button', { name: 'Delete entry' }));
    await user.click(drawer.getByRole('button', { name: 'Delete' }));

    expect(await screen.findByText('Entry deleted')).toBeVisible();
    expect(mockApi).toHaveBeenCalledWith('/weight/entries/entry-8', { method: 'DELETE' });
  });

  it('closes when the entry is already gone, and says other failures', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith((path, options) => {
      if (options?.method === 'PATCH') throw new ApiError(500, { code: 'internal' });
      if (options?.method === 'DELETE') throw new ApiError(404, { code: 'weight_entry_not_found' });
      return listOnly(path);
    });
    const drawer = await openFirstEdit(user);

    await user.click(drawer.getByRole('button', { name: 'Save changes' }));
    expect(await drawer.findByText("We couldn't save that")).toBeVisible();

    await user.click(drawer.getByRole('button', { name: 'Delete entry' }));
    await user.click(drawer.getByRole('button', { name: 'Delete' }));
    expect(await screen.findByText('That entry was already deleted')).toBeVisible();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('offers to try again when the list fails to load', async () => {
    answerWith(() => {
      throw new ApiError(500, { code: 'internal' });
    });
    renderWithClient(<EntriesScreen />);
    expect(
      await screen.findByRole('heading', { name: "We couldn't load your entries" }),
    ).toBeVisible();
  });

  it('shows entries as rows with their details on phones', async () => {
    renderWithClient(<EntriesScreen />);
    await screen.findByRole('table');

    const phone = screen.getAllByRole('list').at(-1);
    expect(phone).toBeDefined();
    const first = within(phone as HTMLElement).getAllByRole('listitem')[0];
    expect(first).toHaveTextContent('98.6 kg−1.0 kgNew low');
    expect(first).toHaveTextContent('Back to my usual routine.');
  });
});
