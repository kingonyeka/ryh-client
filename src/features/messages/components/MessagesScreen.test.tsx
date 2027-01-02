import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { openLiveMessages } from '../live-socket';
import {
  BILLING_CHAT_ID,
  makeConversation,
  makeInbox,
  messagesAnswers,
  REPORT_CHAT_ID,
} from '../test-data';
import { LiveMessagesProvider } from './LiveMessagesProvider';
import { MessagesScreen } from './MessagesScreen';

const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));
jest.mock('../live-socket', () => ({ openLiveMessages: jest.fn() }));

const mockApi = jest.mocked(api);
const NOW = new Date();
const CHAT = `/messages/${REPORT_CHAT_ID}`;

/** GET paths and "POST /path" → answers; a function runs, a missing one is a 404. */
function answerWith(answers: Record<string, unknown>) {
  mockApi.mockImplementation(async (path, options) => {
    const answer = answers[options?.method === 'POST' ? `POST ${path}` : path];
    if (answer === undefined) throw new ApiError(404, { code: 'not_found' });
    return typeof answer === 'function' ? (answer as () => unknown)() : answer;
  });
}

/** Screens of 1200px or more. */
function onDesktop() {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;
}

/** Inside the live connection, as the portal's frame has it. */
const renderLive = (ui: ReactElement) =>
  renderWithClient(<LiveMessagesProvider>{ui}</LiveMessagesProvider>);

beforeEach(() => {
  jest.resetAllMocks();
  mockSearch = '';
  Reflect.deleteProperty(window, 'matchMedia');
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  jest.mocked(openLiveMessages).mockReturnValue({ typing: jest.fn(), close: jest.fn() });
});

describe('MessagesScreen', () => {
  it('lists the conversations on phones without opening, and so reading, any', async () => {
    answerWith(messagesAnswers(NOW));
    renderLive(<MessagesScreen />);

    expect(screen.getByRole('status', { name: 'Loading your messages' })).toBeInTheDocument();
    const row = await screen.findByRole('link', { name: /Your consultation report/ });
    expect(row).toHaveAttribute('href', CHAT);
    expect(row).toHaveTextContent('1 unread');
    expect(screen.getByRole('link', { name: /Payments & receipts/ })).toBeInTheDocument();
    expect(screen.queryByRole('log')).not.toBeInTheDocument();
    expect(mockApi).not.toHaveBeenCalledWith(CHAT);
  });

  it('opens the newest beside the inbox on wide screens, and reads it', async () => {
    onDesktop();
    answerWith(messagesAnswers(NOW));
    renderLive(<MessagesScreen />);

    expect(await screen.findByRole('log')).toHaveTextContent('a small, protein-rich meal is fine');
    const inbox = within(screen.getByRole('region', { name: 'Inbox' }));
    const [first, second] = inbox.getAllByRole('link');
    expect(first).toHaveAttribute('aria-current', 'true');
    expect(first).not.toHaveTextContent('unread');
    expect(second).toHaveAttribute('href', `/messages?conversation=${BILLING_CHAT_ID}`);
    expect(screen.getByRole('link', { name: 'Open conversation' })).toHaveAttribute('href', CHAT);
  });

  it('opens the one in the address', async () => {
    onDesktop();
    mockSearch = `conversation=${BILLING_CHAT_ID}`;
    answerWith(messagesAnswers(NOW));
    renderLive(<MessagesScreen />);

    expect(await screen.findByRole('log')).toHaveTextContent('Your receipt is ready to download.');
  });

  it('searches the conversations', async () => {
    const user = userEvent.setup();
    answerWith(messagesAnswers(NOW));
    renderLive(<MessagesScreen />);

    const search = await screen.findByRole('searchbox', { name: 'Search messages' });
    await user.type(search, 'billing receipt');
    expect(screen.getAllByRole('link')).toHaveLength(1);
    expect(screen.getByText('1 conversation')).toBeInTheDocument();
    await user.type(search, ' nothing');
    expect(screen.getByText('No messages match.')).toBeVisible();
  });

  it('starts a conversation with a topic, then opens it', async () => {
    const user = userEvent.setup();
    mockSearch = 'new=1&topic=billing';
    answerWith({
      '/messages': makeInbox({ conversations: [] }),
      'POST /messages': makeConversation({ id: 'c-new' }),
    });
    renderLive(<MessagesScreen />);

    expect(await screen.findByRole('heading', { name: 'No messages yet' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'New message' }));
    expect(mockPush).toHaveBeenCalledWith('/messages?new=1&topic=consultation', { scroll: false });

    const dialog = within(screen.getByRole('dialog', { name: 'New message' }));
    const topic = dialog.getByRole('combobox', { name: "What's it about?" });
    expect(topic).toHaveValue('billing');
    await user.selectOptions(topic, 'My courses');
    await user.type(dialog.getByRole('textbox', { name: 'Your message' }), 'Which first?');
    await user.click(dialog.getByRole('button', { name: 'Send' }));

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/messages/c-new'));
    expect(mockApi).toHaveBeenCalledWith('/messages', {
      method: 'POST',
      body: expect.objectContaining({ topic: 'course', body: 'Which first?' }),
    });
    await user.click(dialog.getByRole('button', { name: 'Close' }));
    expect(mockReplace).toHaveBeenLastCalledWith('/messages', { scroll: false });
  });

  it("keeps a new message that didn't send, and says when they can't write", async () => {
    const user = userEvent.setup();
    mockSearch = 'new=1';
    const post = jest
      .fn()
      .mockRejectedValueOnce(new ApiError(500, {}))
      .mockRejectedValue(
        new ApiError(403, { code: 'messaging_not_available', detail: 'Messages ended' }),
      );
    answerWith({ '/messages': makeInbox(), 'POST /messages': post });
    renderLive(<MessagesScreen />);

    const dialog = within(await screen.findByRole('dialog', { name: 'New message' }));
    const box = dialog.getByRole('textbox', { name: 'Your message' });
    await user.type(box, 'Hello');
    await user.click(dialog.getByRole('button', { name: 'Send' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent("wasn't sent");
    expect(box).toHaveValue('Hello');
    await user.click(dialog.getByRole('button', { name: 'Send' }));
    expect(await dialog.findByText(/Messages ended\./)).toBeVisible();
  });

  it('explains who can write to someone who never paid', async () => {
    mockSearch = 'new=1';
    answerWith({ '/messages': makeInbox({ conversations: [], canMessage: false }) });
    renderLive(<MessagesScreen />);

    expect(await screen.findByRole('link', { name: 'Book a consultation' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'New message' })).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('offers to try again', async () => {
    const user = userEvent.setup();
    answerWith({});
    renderLive(<MessagesScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your messages");
    answerWith(messagesAnswers(NOW));
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('link', { name: /Your consultation report/ })).toBeVisible();
  });
});
