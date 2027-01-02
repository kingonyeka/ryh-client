import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactElement } from 'react';

import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { openLiveMessages } from '../live-socket';
import {
  fromTeam,
  makeConversation,
  makeInbox,
  makeMessage,
  messagesAnswers,
  REPORT_CHAT_ID,
} from '../test-data';
import { ConversationScreen } from './ConversationScreen';
import { LiveMessagesProvider } from './LiveMessagesProvider';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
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
const mockLive = jest.mocked(openLiveMessages);
const typing = jest.fn();
const NOW = new Date();
const CHAT = `/messages/${REPORT_CHAT_ID}`;
const REPLY = `${CHAT}/messages`;
const READ = `${CHAT}/read`;
const UPLOAD = '/messages/attachments';

type Answers = Record<string, unknown>;

/** GET paths and "POST /path" → answers; a function runs, a missing one is a 404. */
function answerWith(answers: Answers) {
  mockApi.mockImplementation(async (path, options) => {
    const answer = answers[options?.method === 'POST' ? `POST ${path}` : path];
    if (answer === undefined) throw new ApiError(404, { code: 'conversation_not_found' });
    return typeof answer === 'function' ? (answer as () => unknown)() : answer;
  });
}

type Sent = { body: string; clientId: string; attachmentIds: string[] };
const postsTo = (path: string) =>
  mockApi.mock.calls
    .filter(([to, options]) => to === path && options?.method === 'POST')
    .map(([, options]) => options?.body as Sent);

/** What the live connection was opened with, to play the server's part. */
const live = () => mockLive.mock.calls.at(-1)![0];

/** With a mouse and keyboard. */
function onDesktop() {
  window.matchMedia = jest.fn().mockReturnValue({ matches: true }) as typeof window.matchMedia;
}

function showTab(state: 'visible' | 'hidden') {
  Object.defineProperty(document, 'visibilityState', { configurable: true, value: state });
  fireEvent(document, new Event('visibilitychange'));
}

async function open(answers: Answers = {}) {
  answerWith({ ...messagesAnswers(NOW), ...answers });
  const view = renderLive(<ConversationScreen conversationId={REPORT_CHAT_ID} />);
  await screen.findByRole('log');
  return view;
}

const box = () => screen.getByRole('textbox', { name: 'Your message' });
const log = () => screen.getByRole('log');
const sendButton = () => screen.getByRole('button', { name: 'Send' });

/** Inside the live connection, as the portal's frame has it. */
const renderLive = (ui: ReactElement) =>
  renderWithClient(<LiveMessagesProvider>{ui}</LiveMessagesProvider>);

beforeEach(() => {
  jest.resetAllMocks();
  Reflect.deleteProperty(window, 'matchMedia');
  showTab('visible');
  jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  mockLive.mockReturnValue({ typing, close: jest.fn() });
});

describe('ConversationScreen', () => {
  it('shows the messages by day, and whether theirs were read', async () => {
    const thanks = { id: 'm-2', body: 'Thank you!', createdAt: '2026-12-10T18:00:00.000Z' };
    await open({
      [CHAT]: makeConversation({
        seenByStaffAt: '2026-12-10T17:00:00.000Z',
        messages: [makeMessage(), makeMessage(thanks)],
      }),
    });

    const [, first, second] = within(log()).getAllByRole('listitem');
    expect(log()).toHaveTextContent('10 Dec');
    expect(first).toHaveTextContent('4:12 PM · Read');
    expect(second).toHaveTextContent('6:00 PM · Delivered');
  });

  it('sends a reply on Enter with a keyboard; Shift+Enter starts a new line', async () => {
    const user = userEvent.setup();
    onDesktop();
    const reply = makeMessage({ id: 'm-new', body: 'One\ntwo', createdAt: NOW.toISOString() });
    await open({ [`POST ${REPLY}`]: reply });

    await user.type(box(), 'One{Shift>}{Enter}{/Shift}two{Enter}');

    await waitFor(() => expect(log()).toHaveTextContent('One two'));
    expect(postsTo(REPLY)[0]?.body).toBe('One\ntwo');
    expect(box()).toHaveValue('');
    // At most one every 2 seconds, however fast they type.
    expect(typing).toHaveBeenCalledWith(REPORT_CHAT_ID);

    // The same message comes back over the live connection: still shown once.
    const before = within(log()).getAllByRole('listitem').length;
    act(() =>
      live().onEvent({ type: 'message.created', conversationId: REPORT_CHAT_ID, message: reply }),
    );
    expect(within(log()).getAllByRole('listitem')).toHaveLength(before);
  });

  it('keeps Enter for new lines on a phone, and reuses the id when sending again', async () => {
    const user = userEvent.setup();
    const post = jest
      .fn()
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockRejectedValueOnce(new ApiError(429, { code: 'rate_limited' }))
      .mockResolvedValue(makeMessage({ id: 'm-new' }));
    await open({ [`POST ${REPLY}`]: post });

    await user.type(box(), 'One{Enter}two');
    expect(post).not.toHaveBeenCalled();
    await user.click(sendButton());
    expect(await screen.findByRole('alert')).toHaveTextContent('Your words are still here');
    await user.click(sendButton());
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('wait a minute'));
    await user.click(sendButton());
    await waitFor(() => expect(box()).toHaveValue(''));

    expect(postsTo(REPLY)).toHaveLength(3);
    expect(new Set(postsTo(REPLY).map(({ clientId }) => clientId)).size).toBe(1);
  });

  it('replaces the box when their access has ended', async () => {
    const user = userEvent.setup();
    const ended = new ApiError(403, {
      code: 'messaging_not_available',
      detail: 'Messages ended with your refund or cancellation.',
    });
    await open({ [`POST ${REPLY}`]: () => Promise.reject(ended) });

    await user.type(box(), 'Hello?');
    await user.click(sendButton());

    expect(await screen.findByText(/Messages ended with your refund/)).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'contact us' })).toHaveAttribute('href', '/contact');
  });

  it('without access, lets them answer what the care team started but not their own', async () => {
    const closed = { '/messages': makeInbox({ canMessage: false }) };
    const { unmount } = await open({ ...closed, [CHAT]: makeConversation() });
    expect(await screen.findByText(/once you book a call/)).toBeVisible();
    unmount();

    await open({ ...closed, [CHAT]: makeConversation({ messages: [fromTeam()] }) });
    expect(box()).toBeVisible();
  });

  it('says when it is not there, or could not load', async () => {
    const user = userEvent.setup();
    answerWith({ '/messages': makeInbox() });
    const { unmount } = renderLive(<ConversationScreen conversationId="gone" />);
    expect(await screen.findByText("We couldn't find this conversation")).toBeVisible();
    unmount();

    answerWith({ [CHAT]: () => Promise.reject(new ApiError(500, {})) });
    renderLive(<ConversationScreen conversationId={REPORT_CHAT_ID} />);
    expect(await screen.findByText("We couldn't load this conversation")).toBeVisible();
    answerWith(messagesAnswers(NOW));
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('log')).toBeVisible();
  });

  it('comes back here after logging in', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    renderLive(<ConversationScreen conversationId="c-1" />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login?next=%2Fmessages%2Fc-1'));
    expect(mockLive).not.toHaveBeenCalled();
  });
});

describe('files', () => {
  function makeFile(name: string, { size = 1000, type = 'application/pdf' } = {}) {
    const file = new File(['x'], name, { type });
    Object.defineProperty(file, 'size', { value: size });
    return file;
  }
  const attach = (files: File[]) =>
    userEvent.setup({ applyAccept: false }).upload(screen.getByLabelText('Attach files'), files);
  const uploaded = { id: 'f', filename: 'a.pdf', contentType: 'application/pdf', bytes: 1 };

  it('uploads them at once and sends them with the words', async () => {
    const user = userEvent.setup();
    let count = 0;
    const upload = () => {
      count += 1;
      return { ...uploaded, id: `f-${count}` };
    };
    await open({ [`POST ${UPLOAD}`]: upload, [`POST ${REPLY}`]: makeMessage({ id: 'm-new' }) });

    await attach([makeFile('one.pdf'), makeFile('two.pdf')]);
    expect(await screen.findByText('Add a few words to send with your file.')).toBeVisible();
    expect(sendButton()).toBeDisabled();
    await user.click(screen.getByRole('button', { name: 'Remove one.pdf' }));
    await user.type(box(), 'My results');
    await user.click(sendButton());

    await waitFor(() => expect(postsTo(REPLY)).toHaveLength(1));
    expect(postsTo(REPLY)[0]).toMatchObject({ body: 'My results', attachmentIds: ['f-2'] });
    await waitFor(() =>
      expect(screen.queryByRole('list', { name: 'Attached files' })).not.toBeInTheDocument(),
    );
  });

  it('says why one was refused, before or after uploading', async () => {
    const refuse = () => Promise.reject(new ApiError(422, { code: 'file_rejected' }));
    await open({ [`POST ${UPLOAD}`]: refuse });

    await attach([
      makeFile('notes.txt', { type: 'text/plain' }),
      makeFile('big.pdf', { size: 11 * 1024 * 1024 }),
    ]);
    expect(screen.getByText('Only PDF, PNG and JPG files can be sent.')).toBeVisible();
    expect(screen.getByText('Files can be up to 10 MB.')).toBeVisible();
    expect(postsTo(UPLOAD)).toHaveLength(0);

    await attach([makeFile('virus.pdf')]);
    expect(await screen.findByText(/didn't pass our safety check/)).toBeVisible();
    expect(screen.queryByText('notes.txt')).not.toBeInTheDocument();
  });

  it('takes five at most', async () => {
    await open({ [`POST ${UPLOAD}`]: uploaded });

    await attach([1, 2, 3, 4, 5, 6].map((number) => makeFile(`${number}.pdf`)));
    expect(screen.getByText(/the most a message can carry: 5 files/)).toBeVisible();
    expect(screen.getByLabelText('Attach files')).toBeDisabled();
    expect(postsTo(UPLOAD)).toHaveLength(5);
  });

  it('opens one through its short-lived link', async () => {
    const user = userEvent.setup();
    const tab = { opener: window, location: { href: '' }, close: jest.fn() };
    window.open = jest.fn(() => tab as unknown as Window);
    const link = jest
      .fn()
      .mockResolvedValueOnce({ url: 'https://files.test/signed', filename: 'Late meals.pdf' })
      .mockRejectedValue(new ApiError(500, {}));
    await open({ [`${UPLOAD}/f-1`]: link });

    const file = screen.getByRole('button', { name: /Late meals\.pdf/ });
    await user.click(file);
    await waitFor(() => expect(tab.location.href).toBe('https://files.test/signed'));
    expect(tab.opener).toBeNull();

    await user.click(file);
    expect(await screen.findByText("The file didn't open")).toBeInTheDocument();
    expect(tab.close).toHaveBeenCalled();
  });
});

describe('live', () => {
  const arrive = (message = fromTeam({ id: 'm-live', body: 'Yes, that is fine.' })) =>
    act(async () =>
      live().onEvent({ type: 'message.created', conversationId: REPORT_CHAT_ID, message }),
    );
  const loads = () => mockApi.mock.calls.filter(([path]) => path === CHAT).length;

  it('shows typing, the reply, and marks it read', async () => {
    await open({ [`POST ${READ}`]: {} });
    const by = { name: 'Amara Okafor' };
    act(() => live().onEvent({ type: 'typing', conversationId: REPORT_CHAT_ID, by }));
    expect(screen.getByText('Amara Okafor is typing…')).toBeVisible();

    await arrive();
    expect(log()).toHaveTextContent('Yes, that is fine.');
    expect(screen.queryByText(/is typing/)).not.toBeInTheDocument();
    await waitFor(() => expect(postsTo(READ)).toHaveLength(1));
  });

  it('waits until the tab is looked at before marking it read', async () => {
    await open({ [`POST ${READ}`]: {} });
    showTab('hidden');
    await arrive();
    expect(postsTo(READ)).toHaveLength(0);

    act(() => showTab('visible'));
    await waitFor(() => expect(postsTo(READ)).toHaveLength(1));
  });

  it('turns "Delivered" into "Read"', async () => {
    await open({ [CHAT]: makeConversation() });
    expect(log()).toHaveTextContent('Delivered');

    const at = NOW.toISOString();
    act(() => live().onEvent({ type: 'read', conversationId: REPORT_CHAT_ID, by: 'staff', at }));
    await waitFor(() => expect(log()).not.toHaveTextContent('Delivered'));
  });

  it('loads again once connected, and for a message too long to send', async () => {
    await open();
    expect(loads()).toBe(1);

    act(() => live().onLive(true));
    await waitFor(() => expect(loads()).toBe(2));
    act(() => live().onEvent({ type: 'message.created', conversationId: REPORT_CHAT_ID }));
    await waitFor(() => expect(loads()).toBe(3));
  });

  it('asks every 30 seconds while the connection is down', async () => {
    jest.useFakeTimers({ advanceTimers: true });
    try {
      await open();
      act(() => jest.advanceTimersByTime(30_000));
      await waitFor(() => expect(loads()).toBe(2));

      act(() => live().onLive(true));
      await waitFor(() => expect(loads()).toBe(3));
      act(() => jest.advanceTimersByTime(90_000));
      expect(loads()).toBe(3);
    } finally {
      jest.useRealTimers();
    }
  });
});
