import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { renderWithClient } from '@/test/render';

import { downloadProfilePdf, emailProfile } from '../api';
import { emailErrorMessage } from '../hooks/useProfileFile';

import { ProfileActions } from './ProfileActions';

jest.mock('../api', () => ({ emailProfile: jest.fn(), downloadProfilePdf: jest.fn() }));

const mockEmail = jest.mocked(emailProfile);
const mockPdf = jest.mocked(downloadProfilePdf);

describe('ProfileActions', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockEmail.mockResolvedValue({ sentTo: 'test@example.com' });
  });

  it('goes back to the answers and says what the profile is', () => {
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember={false} canGetFile />);

    expect(screen.getByRole('link', { name: 'Back to my answers' })).toHaveAttribute(
      'href',
      '/assessment/review',
    );
    expect(screen.getByText(/not a diagnosis/)).toBeInTheDocument();
  });

  it('hides email and PDF from people who have not paid', () => {
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember canGetFile={false} />);

    expect(screen.getByRole('link', { name: 'Back to my answers' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Email me my profile' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Download PDF' })).not.toBeInTheDocument();
  });

  it('emails a member straight away', async () => {
    const user = userEvent.setup();
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Email me my profile' }));

    expect(mockEmail).toHaveBeenCalledWith('asm-1', undefined);
    expect(await screen.findByText("We've sent it to test@example.com")).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('tells a member when sending failed', async () => {
    const user = userEvent.setup();
    mockEmail.mockRejectedValue(new TypeError('Failed to fetch'));
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Email me my profile' }));

    expect(await screen.findByText("Your profile wasn't sent")).toBeInTheDocument();
  });

  it('asks a guest where to send it, checks the address, then sends', async () => {
    const user = userEvent.setup();
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember={false} canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Email me my profile' }));
    const dialog = screen.getByRole('dialog', { name: 'Email me my profile' });

    await user.click(within(dialog).getByRole('button', { name: 'Send my profile' }));
    expect(within(dialog).getByLabelText('Email')).toHaveAccessibleDescription(
      'Enter your email address.',
    );
    expect(mockEmail).not.toHaveBeenCalled();

    await user.type(within(dialog).getByLabelText('Email'), 'test@example.com');
    await user.type(within(dialog).getByLabelText('Full name (optional)'), ' Jane Test ');
    await user.click(within(dialog).getByRole('button', { name: 'Send my profile' }));

    expect(mockEmail).toHaveBeenCalledWith('asm-1', {
      email: 'test@example.com',
      fullName: 'Jane Test',
    });
    expect(await screen.findByText("We've sent it to test@example.com")).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('says when a guest has sent it too often', async () => {
    const user = userEvent.setup();
    mockEmail.mockRejectedValue(
      new ApiError(429, { code: 'too_many_emails', retryAfterSeconds: 600 }),
    );
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember={false} canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Email me my profile' }));
    const dialog = screen.getByRole('dialog');
    await user.type(within(dialog).getByLabelText('Email'), 'test@example.com');
    await user.click(within(dialog).getByRole('button', { name: 'Send my profile' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      "You've emailed your profile 3 times this hour. Try again in 10 minutes.",
    );
    expect(mockEmail).toHaveBeenCalledWith('asm-1', { email: 'test@example.com' });

    await user.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('downloads the PDF under the name the API gave it', async () => {
    const user = userEvent.setup();
    const createObjectURL = jest.fn(() => 'blob:profile');
    const revokeObjectURL = jest.fn();
    Object.assign(URL, { createObjectURL, revokeObjectURL });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mockPdf.mockResolvedValue({
      blob: new Blob(['%PDF']),
      filename: 'reclaim-assessment-RYH-A-1.pdf',
    });
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember={false} canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));

    await waitFor(() => expect(click).toHaveBeenCalledTimes(1));
    expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe(
      'reclaim-assessment-RYH-A-1.pdf',
    );
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:profile');
    click.mockRestore();
  });

  it('uses a plain name, or says so when the download fails', async () => {
    const user = userEvent.setup();
    Object.assign(URL, { createObjectURL: jest.fn(() => 'blob:x'), revokeObjectURL: jest.fn() });
    const click = jest.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    mockPdf.mockResolvedValueOnce({ blob: new Blob(['%PDF']) });
    mockPdf.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<ProfileActions assessmentId="asm-1" isMember={false} canGetFile />);

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    await waitFor(() => expect(click).toHaveBeenCalled());
    expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe(
      'reclaim-assessment-profile.pdf',
    );

    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(await screen.findByText("We couldn't download your profile")).toBeInTheDocument();
    click.mockRestore();
  });
});

describe('emailErrorMessage', () => {
  it('words each failure', () => {
    expect(emailErrorMessage(new ApiError(429, { code: 'too_many_emails' }))).toBe(
      "You've emailed your profile 3 times this hour. Please try again later.",
    );
    expect(
      emailErrorMessage(new ApiError(429, { code: 'too_many_emails', retryAfterSeconds: 30 })),
    ).toBe("You've emailed your profile 3 times this hour. Try again in 1 minute.");
    expect(emailErrorMessage(new TypeError('Failed to fetch'))).toMatch(/couldn't send/);
  });
});
