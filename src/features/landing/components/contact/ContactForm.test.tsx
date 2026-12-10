import { screen, within } from '@testing-library/react';
import userEvent, { type UserEvent } from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { sendContactRequest } from '../../api';
import { ContactForm } from './ContactForm';

jest.mock('../../api', () => ({
  ...jest.requireActual('../../api'),
  sendContactRequest: jest.fn(),
}));

const mockSend = jest.mocked(sendContactRequest);
const SENT = {
  reference: 'RYH-7KQ2MX',
  topic: 'program',
  receivedAt: '2026-12-10T10:15:00.000Z',
  email: 'test@example.com',
};
// The hook waits a real second before asking again after a 409.
const RETRY_TEST_TIMEOUT_MS = 10_000;

const field = {
  fullName: () => screen.getByRole('textbox', { name: 'Full name' }),
  email: () => screen.getByRole('textbox', { name: 'Email' }),
  phone: () => screen.getByRole('textbox', { name: 'Phone' }),
  requestType: () => screen.getByRole('combobox', { name: 'Request type' }),
  message: () => screen.getByRole('textbox', { name: 'Additional info / description' }),
  consent: () =>
    screen.getByRole('checkbox', {
      name: 'I agree that Reclaim can contact me about this request.',
    }),
};

function submitButton() {
  return screen.getByRole('button', { name: 'Send request' });
}

// Pastes rather than types each character, which keeps these long forms well inside the timeout.
async function enter(user: UserEvent, input: HTMLElement, text: string) {
  await user.click(input);
  await user.paste(text);
}

async function fillForm(user: UserEvent, { phone = '(214) 555-0187' } = {}) {
  await enter(user, field.fullName(), 'Jane Test');
  await enter(user, field.email(), 'test@example.com');
  if (phone) await enter(user, field.phone(), phone);
  await user.selectOptions(field.requestType(), '12-week coaching');
  await enter(user, field.message(), 'Does the January cohort fit night shifts?');
  await user.click(field.consent());
}

function sentKey(call: number) {
  return mockSend.mock.calls[call]?.[1].idempotencyKey;
}

describe('ContactForm', () => {
  beforeEach(() => mockSend.mockReset());

  it('starts empty and checks the required fields before sending anything', async () => {
    const user = userEvent.setup();
    renderWithClient(<ContactForm />);

    expect(field.fullName()).toHaveValue('');
    expect(field.requestType()).toHaveValue('');
    await user.click(submitButton());

    expect(field.fullName()).toHaveFocus();
    expect(field.fullName()).toHaveAccessibleDescription(
      'As you’d like us to address you. Enter your name.',
    );
    expect(field.email()).toHaveAttribute('aria-invalid', 'true');
    expect(field.phone()).not.toHaveAttribute('aria-invalid');
    expect(screen.getByText('Choose a request type.')).toBeVisible();
    expect(screen.getByText('Tell us a little about your request.')).toBeVisible();
    expect(
      screen.getByText('Tick the box so we can contact you about this request.'),
    ).toBeVisible();
    expect(mockSend).not.toHaveBeenCalled();

    await user.type(field.fullName(), 'J');
    expect(field.fullName()).not.toHaveAttribute('aria-invalid');
  });

  it('explains a phone number it cannot use', async () => {
    const user = userEvent.setup();
    renderWithClient(<ContactForm />);

    await fillForm(user, { phone: '12' });
    await user.click(submitButton());

    expect(field.phone()).toHaveFocus();
    expect(
      screen.getByText('Enter a US phone number, like (214) 555-0187, or leave it empty.'),
    ).toBeVisible();
  });

  it('asks for a message of at least 10 characters', async () => {
    const user = userEvent.setup();
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.clear(field.message());
    await enter(user, field.message(), 'Hi there');
    await user.click(submitButton());

    expect(field.message()).toHaveFocus();
    expect(screen.getByText('Use at least 10 characters.')).toBeVisible();
    expect(mockSend).not.toHaveBeenCalled();
  });

  it('says when sending failed, and keeps the request key for a plain retry', async () => {
    const user = userEvent.setup();
    mockSend.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.click(submitButton());

    const alert = await screen.findByRole('alert');
    expect(within(alert).getByText('We couldn’t send your request')).toBeVisible();
    expect(alert).toHaveTextContent('hello@reclaim.example');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(submitButton()).toBeEnabled();

    // The same request again keeps its key; an edit makes it a new request.
    await user.click(submitButton());
    expect(sentKey(1)).toBe(sentKey(0));
    await user.type(field.message(), '!');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    await user.click(submitButton());
    expect(sentKey(2)).not.toBe(sentKey(0));
  });

  it('sends the request once and confirms it with the reference', async () => {
    const user = userEvent.setup();
    mockSend.mockResolvedValue(SENT);
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.click(submitButton());

    expect(mockSend).toHaveBeenCalledTimes(1);
    expect(mockSend).toHaveBeenCalledWith(
      {
        fullName: 'Jane Test',
        email: 'test@example.com',
        phone: '(214) 555-0187',
        requestType: 'program',
        message: 'Does the January cohort fit night shifts?',
        consent: true,
      },
      { idempotencyKey: expect.any(String) },
    );
    const dialog = within(await screen.findByRole('dialog', { name: 'Message sent' }));
    expect(dialog.getByText(/^Thank you, Jane\./)).toBeVisible();
    [
      ['Reference', 'RYH-7KQ2MX'],
      ['Request type', '12-week coaching'],
      ['We’ll reply to', 'test@example.com'],
      ['Or call', '(214) 555-0187'],
    ].forEach(([label = '', value = '']) =>
      expect(dialog.getByText(label).nextElementSibling).toHaveTextContent(value),
    );
    expect(dialog.getByRole('link', { name: 'Back to home' })).toHaveAttribute('href', '/');
  });

  it('leaves out the phone row when no phone was given', async () => {
    const user = userEvent.setup();
    mockSend.mockResolvedValue(SENT);
    renderWithClient(<ContactForm />);

    await fillForm(user, { phone: '' });
    await user.click(submitButton());

    const dialog = within(await screen.findByRole('dialog', { name: 'Message sent' }));
    expect(dialog.queryByText('Or call')).not.toBeInTheDocument();
  });

  it('starts a fresh request after Done', async () => {
    const user = userEvent.setup();
    mockSend.mockResolvedValue(SENT);
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.click(submitButton());
    await user.click(await screen.findByRole('button', { name: 'Done' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(field.fullName()).toHaveValue('');
    expect(field.consent()).not.toBeChecked();

    await fillForm(user);
    await user.click(submitButton());
    await user.click(await screen.findByRole('button', { name: 'Close' }));
    expect(sentKey(1)).not.toBe(sentKey(0));
  });

  it(
    'asks again with the same key while the request is still processing',
    async () => {
      const user = userEvent.setup();
      mockSend
        .mockRejectedValueOnce(new ApiError(409, { code: 'idempotency_in_progress' }))
        .mockResolvedValueOnce(SENT);
      renderWithClient(<ContactForm />);

      await fillForm(user);
      await user.click(submitButton());

      expect(
        await screen.findByRole('dialog', { name: 'Message sent' }, { timeout: 3000 }),
      ).toBeVisible();
      expect(mockSend).toHaveBeenCalledTimes(2);
      expect(sentKey(1)).toBe(sentKey(0));
    },
    RETRY_TEST_TIMEOUT_MS,
  );

  it('puts the API field messages under their fields', async () => {
    const user = userEvent.setup();
    mockSend.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'email', message: 'This email address cannot receive mail.' }],
      }),
    );
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.click(submitButton());

    expect(await screen.findByText('This email address cannot receive mail.')).toBeVisible();
    expect(field.email()).toHaveFocus();
    expect(screen.getByRole('alert')).toHaveTextContent('Some details need another look');
  });

  it('puts the API’s topic message under Request type', async () => {
    const user = userEvent.setup();
    mockSend.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'topic', message: 'Choose one of the topics.' }],
      }),
    );
    renderWithClient(<ContactForm />);

    await fillForm(user);
    await user.click(submitButton());

    expect(await screen.findByText('Choose one of the topics.')).toBeVisible();
    expect(field.requestType()).toHaveFocus();
  });

  it('links to the privacy notice', () => {
    renderWithClient(<ContactForm />);

    expect(screen.getByRole('link', { name: 'privacy notice' })).toHaveAttribute(
      'href',
      '/privacy',
    );
  });
});
