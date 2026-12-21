import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { api, ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { makeConversation, makeInbox, makeRow } from '../test-data';
import { AskQuestion } from './AskQuestion';

const mockPush = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const mockApi = jest.mocked(api);
const ABOUT = 'Fit Consultation report, 26 Nov 2026';

/** The bodies of the messages sent so far. */
const sent = () =>
  mockApi.mock.calls
    .filter(([, options]) => options?.method === 'POST')
    .map(([, options]) => options?.body as { body: string; clientId: string; topic: string });

function answer(post: () => Promise<unknown>, canMessage = true) {
  mockApi.mockImplementation(async (_path, options) =>
    options?.method === 'POST' ? post() : makeInbox({ canMessage }),
  );
}

describe('AskQuestion', () => {
  beforeEach(() => jest.resetAllMocks());

  it('sends the question with what it is about, then clears the box', async () => {
    const user = userEvent.setup();
    const onSent = jest.fn();
    answer(async () => makeConversation({ id: 'c-1' }));
    renderWithClient(
      <AskQuestion about={ABOUT} suggestions={['What does BMI 36.3 mean?']} onSent={onSent} />,
    );

    const box = await screen.findByRole('textbox', { name: 'Your question' });
    expect(screen.getByText('The care team replies Mon–Fri, 9:00–17:00 CT')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Send' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'What does BMI 36.3 mean?' }));
    expect(box).toHaveValue('What does BMI 36.3 mean?');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Your question is on its way')).toBeInTheDocument();
    expect(sent()).toEqual([
      {
        topic: 'consultation',
        body: `What does BMI 36.3 mean?\n\nAbout: ${ABOUT}`,
        clientId: expect.any(String),
        attachmentIds: [],
      },
    ]);
    expect(box).toHaveValue('');
    expect(onSent).toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'View' }));
    expect(mockPush).toHaveBeenCalledWith('/messages/c-1');
  });

  it('reuses the id when the same question is tried again, and not once it changes', async () => {
    const user = userEvent.setup();
    answer(() => Promise.reject(new ApiError(500, {})));
    renderWithClient(<AskQuestion about={ABOUT} />);

    await user.type(await screen.findByRole('textbox'), 'Is this normal?');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByRole('alert')).toHaveTextContent("Your question wasn't sent");
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(sent()).toHaveLength(2));
    await user.type(screen.getByRole('textbox'), ' At all?');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await waitFor(() => expect(sent()).toHaveLength(3));

    const [first, second, third] = sent().map(({ clientId }) => clientId);
    expect(second).toBe(first);
    expect(third).not.toBe(first);
  });

  it("doesn't send it again when the first try did arrive", async () => {
    const user = userEvent.setup();
    answer(() => Promise.reject(new TypeError('Failed to fetch')));
    renderWithClient(<AskQuestion about={ABOUT} />);
    await user.type(await screen.findByRole('textbox'), 'Is this normal?');
    await user.click(screen.getByRole('button', { name: 'Send' }));
    await screen.findByRole('alert');

    // Only its answer was lost: the conversation is in the inbox.
    const started = makeRow({ id: 'c-9', lastMessagePreview: `Is this normal? About: ${ABOUT}` });
    mockApi.mockImplementation(async (path) =>
      path === '/messages'
        ? makeInbox({ conversations: [started, makeRow()] })
        : makeConversation({ id: 'c-9' }),
    );
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Your question is on its way')).toBeInTheDocument();
    expect(sent()).toHaveLength(1);
  });

  it('says who can write, before or after trying', async () => {
    const user = userEvent.setup();
    answer(() => Promise.reject(new ApiError(403, { code: 'messaging_not_available' })));
    renderWithClient(<AskQuestion about={ABOUT} />);
    await user.type(await screen.findByRole('textbox'), 'Hello?');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText(/once you book a call or join a course/)).toBeVisible();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it('offers a consultation to someone who has not paid for anything', async () => {
    answer(async () => ({}), false);
    renderWithClient(<AskQuestion about={ABOUT} />);

    expect(await screen.findByRole('link', { name: 'Book a consultation' })).toHaveAttribute(
      'href',
      '/book?only=consultations',
    );
  });
});
