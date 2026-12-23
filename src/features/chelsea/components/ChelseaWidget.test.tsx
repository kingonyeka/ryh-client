import { act, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { makeEnrolment, makeMe } from '@/features/enrollment/test-data';
import { usePathname } from 'next/navigation';

import { useAccount } from '@/hooks/useAccount';
import { api, ApiError, RATE_LIMITED } from '@/lib/api-client';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import type { Audience } from '../content';
import type { ChelseaMessage } from '../schemas';
import { FEEL_GREAT_BUTTON, makeChelseaMessage, makeTeamMessage } from '../test-data';
import { ChelseaWidget, GREETING_DELAY_MS } from './ChelseaWidget';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
  usePathname: jest.fn(),
}));
jest.mock('@/hooks/useAccount', () => ({ useAccount: jest.fn() }));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const mockUseAccount = jest.mocked(useAccount);
const mockPathname = jest.mocked(usePathname);
const POLL_MS = 5000;
const START = 'POST /chelsea/chat';
const SEND = 'POST /chelsea/chat/messages';
const POLL = 'GET /chelsea/chat/messages';

type Body = { sessionId?: string; text?: string; email?: string };
type Handler = (body: Body, path: string) => unknown;

/** Answers the chat's calls; `send` and `poll` decide Chelsea's and the team's messages. */
function answerWith({
  send = () => ({ replies: [makeChelseaMessage()] }),
  poll = () => ({ messages: [] }),
  extra = {},
}: { send?: Handler; poll?: Handler; extra?: Record<string, unknown> } = {}) {
  let sessions = 0;
  mockApi.mockImplementation(async (path, options) => {
    const method = options?.method ?? 'GET';
    const body = (options?.body ?? {}) as Body;
    if (`${method} ${path}` === START) {
      sessions += 1;
      return { sessionId: `session-${sessions}-0123456789abcdefghijklmnopq` };
    }
    if (`${method} ${path}` === SEND) return send(body, path);
    if (method === 'GET' && path.startsWith('/chelsea/chat/messages?')) return poll(body, path);
    if (path in extra) return extra[path];
    throw new ApiError(404, { code: 'not_found' });
  });
}

const calls = (key: string) =>
  mockApi.mock.calls.filter(([path, options]) => {
    const method = options?.method ?? 'GET';
    return key === POLL
      ? method === 'GET' && path.startsWith('/chelsea/chat/messages?')
      : `${method} ${path}` === key;
  });

function signedIn(isMember: boolean) {
  mockUseAccount.mockReturnValue({
    data: isMember ? TEST_ACCOUNT : null,
  } as unknown as ReturnType<typeof useAccount>);
}

function show(audience: Audience = 'visitor') {
  // renderWithClient puts the chat's provider around it, as the app does.
  return renderWithClient(<ChelseaWidget audience={audience} />);
}

/** The round button (the panel has its own close buttons; only this one says if it's open). */
const launcher = () => {
  const button = screen
    .getAllByRole('button', { name: /^(Chat with Chelsea|Close the chat)/ })
    .find((candidate) => candidate.hasAttribute('aria-expanded'));
  if (!button) throw new Error('No chat button');
  return button;
};
const panel = () => screen.getByRole('dialog', { name: 'Chat with Chelsea' });
const conversation = () => screen.getByRole('log', { name: 'Conversation' });

async function sendMessage(user: ReturnType<typeof userEvent.setup>, text: string) {
  await user.type(screen.getByRole('textbox', { name: 'Message' }), text);
  await user.click(screen.getByRole('button', { name: 'Send' }));
}

describe('ChelseaWidget (CW·01–10)', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    signedIn(false);
    mockPathname.mockReturnValue('/');
  });

  it('stays out of the way of a care-team conversation’s own message box', () => {
    answerWith();
    mockPathname.mockReturnValue('/messages/conv-1');
    show('member');
    expect(screen.queryByRole('button', { name: 'Chat with Chelsea' })).not.toBeInTheDocument();
  });

  it('opens on Home and asks a popular question, showing Chelsea’s link as a card', async () => {
    const user = userEvent.setup();
    let answer: () => void = () => undefined;
    answerWith({
      send: () =>
        new Promise((resolve) => {
          answer = () =>
            resolve({
              replies: [
                makeChelseaMessage({
                  id: 'r1',
                  text: 'Absolutely 😊',
                  buttons: [FEEL_GREAT_BUTTON],
                }),
                makeChelseaMessage({
                  id: 'r2',
                  text: 'More at https://example.com/feel-great.',
                  at: '2026-12-23T15:00:02.000Z',
                }),
              ],
            });
        }),
    });
    show();

    await user.click(launcher());
    expect(panel()).toHaveFocus();
    expect(within(panel()).getByRole('heading', { level: 2, name: /Hi there/ })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Shortcuts' })).toBeVisible();
    expect(launcher()).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByRole('button', { name: 'What is the Feel Great protocol?' }));

    expect(conversation()).toHaveTextContent("Hi, I'm Chelsea 👋 What brings you here today?");
    expect(conversation()).toHaveTextContent('You: What is the Feel Great protocol?');
    expect(screen.getByText('Chelsea is typing')).toBeInTheDocument();
    // While Chelsea writes, only the team can be asked for.
    expect(screen.getByRole('button', { name: 'Talk to the team' })).toBeDisabled();
    await waitFor(() => expect(calls(SEND)).toHaveLength(1));
    expect(calls(START)[0]?.[1]).toMatchObject({ method: 'POST', body: {} });
    expect(calls(SEND)[0]?.[1]?.body).toEqual({
      sessionId: 'session-1-0123456789abcdefghijklmnopq',
      text: 'What is the Feel Great protocol?',
    });

    act(() => answer());

    const card = await screen.findByRole('article', { name: 'The Feel Great protocol' });
    expect(card).toHaveTextContent('Information page');
    expect(card).toHaveTextContent('reclaimyourhealthwithdrdieter.com');
    expect(
      within(card).getByRole('link', { name: 'Open the page (opens in a new tab)' }),
    ).toHaveAttribute('href', FEEL_GREAT_BUTTON.url);
    expect(screen.getByRole('link', { name: /example.com\/feel-great/ })).toHaveAttribute(
      'target',
      '_blank',
    );
    expect(screen.queryByText('Chelsea is typing')).not.toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Suggested questions' })).getAllByRole('button'),
    ).toHaveLength(3);
  });

  it('passes the chat to the team, takes an email for their reply and asks for new messages', async () => {
    const user = userEvent.setup();
    let teamHasReplied = false;
    answerWith({
      send: (body) =>
        body.email
          ? { replies: [] }
          : { replies: [makeChelseaMessage({ text: "I've passed your chat to the team." })] },
      poll: () => ({ messages: teamHasReplied ? [makeTeamMessage()] : [] }),
    });
    show();

    await user.click(launcher());
    await user.click(screen.getByRole('button', { name: 'Messages' }));
    expect(screen.getByRole('heading', { level: 2, name: 'Chelsea' })).toBeVisible();
    expect(screen.getByText("Reclaim's AI coach · replies right away")).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Talk to the team' }));

    expect(await screen.findByRole('heading', { level: 2, name: 'Reclaim team' })).toBeVisible();
    expect(calls(SEND)[0]?.[1]?.body).toMatchObject({ text: 'Can I talk to someone?' });
    expect(screen.getByText('Usually replies within a few hours')).toBeVisible();
    expect(conversation()).toHaveTextContent('Passed to the Reclaim team');
    expect(screen.queryByRole('list', { name: 'Suggested questions' })).not.toBeInTheDocument();
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveAttribute(
      'placeholder',
      'Write to the team…',
    );

    const email = screen.getByRole('textbox', {
      name: 'Where should the team reply if you leave this page?',
    });
    await user.type(email, 'not-an-email');
    await user.click(screen.getByRole('button', { name: 'Save my email' }));
    expect(email).toHaveAccessibleDescription('Enter an email like name@example.com');
    expect(calls(SEND)).toHaveLength(1);

    await user.clear(email);
    await user.type(email, 'test@example.com');
    await user.click(screen.getByRole('button', { name: 'Save my email' }));

    await waitFor(() =>
      expect(screen.queryByRole('button', { name: 'Save my email' })).not.toBeInTheDocument(),
    );
    expect(calls(SEND)[1]?.[1]?.body).toMatchObject({
      text: 'test@example.com',
      email: 'test@example.com',
    });
    expect(conversation()).toHaveTextContent('You: test@example.com');
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();

    // The poll asks for what came after Chelsea's last reply.
    await waitFor(() => expect(calls(POLL).length).toBeGreaterThan(0));
    teamHasReplied = true;
    await waitFor(
      () => expect(conversation()).toHaveTextContent('Rae · Reclaim team: Hi, this is Rae'),
      { timeout: POLL_MS + 2000 },
    );
    expect(calls(POLL).at(-1)?.[0]).toContain('after=2026-12-23T15%3A00%3A01.000Z');
  }, 15_000);

  it('teases a reply that comes while the chat is closed, and counts it on the button', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const replies: ChelseaMessage[] = [];
    answerWith({ poll: () => ({ messages: replies }) });
    show();

    await user.click(launcher());
    await user.click(screen.getByRole('button', { name: /^Ask Chelsea a question/ }));
    await sendMessage(user, 'Can I take it with metformin?');
    await screen.findByText(/definitely not alone/);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher()).toHaveFocus();

    replies.push(makeTeamMessage({ text: 'Dr. Dieter says yes, with one tip. Tap to read.' }));
    await act(() => jest.advanceTimersByTimeAsync(POLL_MS));

    expect(
      await screen.findByRole('button', { name: 'Chat with Chelsea (1 new message)' }),
    ).toBeVisible();
    const teaser = screen.getByRole('button', { name: /Dr\. Dieter says yes/ });
    expect(teaser).toHaveTextContent('Rae · Reclaim team');

    await user.click(screen.getByRole('button', { name: 'Hide this message' }));
    expect(screen.queryByRole('button', { name: /Dr\. Dieter says yes/ })).not.toBeInTheDocument();
    expect(launcher()).toHaveAccessibleName('Chat with Chelsea (1 new message)');

    await user.click(launcher());
    expect(conversation()).toHaveTextContent('Dr. Dieter says yes');
    expect(screen.getByRole('heading', { level: 2, name: 'Reclaim team' })).toBeVisible();
    jest.useRealTimers();
  });

  it('greets a visitor once, a few seconds in; closing the greeting keeps it closed', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith();
    show();

    expect(screen.queryByText(/Questions about blood sugar/)).not.toBeInTheDocument();
    await act(() => jest.advanceTimersByTimeAsync(GREETING_DELAY_MS));
    expect(screen.getByRole('button', { name: /Questions about blood sugar/ })).toHaveTextContent(
      'Chelsea · Reclaim',
    );

    await user.click(screen.getByRole('button', { name: 'Hide this message' }));
    await act(() => jest.advanceTimersByTimeAsync(GREETING_DELAY_MS));
    expect(screen.queryByText(/Questions about blood sugar/)).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('opens Home from the greeting teaser', async () => {
    jest.useFakeTimers();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    answerWith();
    show();

    await act(() => jest.advanceTimersByTimeAsync(GREETING_DELAY_MS));
    await user.click(screen.getByRole('button', { name: /Questions about blood sugar/ }));
    expect(screen.getByRole('heading', { level: 2, name: /Hi there/ })).toBeVisible();
    expect(screen.queryByText(/Questions about blood sugar/)).not.toBeInTheDocument();
    jest.useRealTimers();
  });

  it('says when a message didn’t send, and sends it again', async () => {
    const user = userEvent.setup();
    let failures: unknown[] = [
      new ApiError(429, { code: RATE_LIMITED }),
      new ApiError(500, { code: 'internal' }),
    ];
    answerWith({
      send: () => {
        const failure = failures.shift();
        if (failure) throw failure;
        return { replies: [makeChelseaMessage()] };
      },
    });
    show();

    await user.click(launcher());
    await user.click(screen.getByRole('button', { name: 'Messages' }));
    await sendMessage(user, 'Hello');
    expect(await screen.findByText(/You're sending messages quickly/)).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/Couldn't send\./)).toBeVisible();

    failures = [];
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByText(/definitely not alone/)).toBeVisible();
    expect(screen.queryByText(/Couldn't send/)).not.toBeInTheDocument();
    expect(calls(SEND)).toHaveLength(3);
    // The session started once and is reused.
    expect(calls(START)).toHaveLength(1);
  });

  it('starts a new chat from the menu, with a new session', async () => {
    const user = userEvent.setup();
    answerWith();
    show();

    await user.click(launcher());
    await user.click(screen.getByRole('button', { name: 'Messages' }));
    await sendMessage(user, 'Hello');
    await screen.findByText(/definitely not alone/);

    await user.click(screen.getByRole('button', { name: 'Chat options' }));
    await user.click(screen.getByRole('menuitem', { name: 'Start a new chat' }));
    expect(conversation()).not.toHaveTextContent('Hello');
    expect(conversation()).toHaveTextContent("Hi, I'm Chelsea");

    await sendMessage(user, 'Hi again');
    await waitFor(() => expect(calls(START)).toHaveLength(2));
    expect(calls(SEND)[1]?.[1]?.body).toMatchObject({
      sessionId: 'session-2-0123456789abcdefghijklmnopq',
    });

    await user.click(screen.getByRole('button', { name: 'Chat options' }));
    await user.click(screen.getByRole('menuitem', { name: 'Close' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('goes back to Home and closes from there', async () => {
    const user = userEvent.setup();
    answerWith();
    show();

    await user.click(launcher());
    await user.click(screen.getByRole('button', { name: /^Ask Chelsea a question/ }));
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveFocus();
    // An empty message isn't sent.
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(calls(SEND)).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: 'Back to the chat home' }));
    expect(screen.getByRole('button', { name: 'Home', current: 'page' })).toBeVisible();
    await user.click(within(panel()).getByRole('button', { name: 'Close the chat' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(launcher()).toHaveFocus();
  });

  it('greets a member by name with their program week, and doesn’t ask for their email', async () => {
    const user = userEvent.setup();
    signedIn(true);
    answerWith({
      send: () => ({
        replies: [makeChelseaMessage({ text: "I've passed your chat to the team." })],
      }),
      extra: {
        '/coaching/me': makeMe({ currentEnrolmentId: 'enr-1', hold: null }),
        '/coaching/enrolments/enr-1': makeEnrolment(),
      },
    });
    show('member');

    await user.click(launcher());
    // A member has no greeting teaser.
    await user.click(screen.getByRole('button', { name: 'Messages' }));
    expect(
      await screen.findByText(
        "Hi Jane 👋 You're on week 6 of the 12-Week Metabolic Reset. How can I help?",
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'When is my next consultation?' })).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Talk to the team' }));
    expect(await screen.findByRole('heading', { level: 2, name: 'Reclaim team' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Save my email' })).not.toBeInTheDocument();
  });
});
