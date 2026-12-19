import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getBooking, saveBookingDetails } from '../api';
import { TEST_BOOKING_ID, makeBooking } from '../test-data';

import { DetailsScreen } from './DetailsScreen';

const mockPush = jest.fn();
let mockSearch = `booking=${TEST_BOOKING_ID}`;

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('../api', () => ({ getBooking: jest.fn(), saveBookingDetails: jest.fn() }));

const mockSave = jest.mocked(saveBookingDetails);
const TIME_HREF = `/book/time?type=fit&booking=${TEST_BOOKING_ID}`;

const field = (name: string) => screen.getByRole('textbox', { name });
const submit = () => screen.getByRole('button', { name: /Continue to payment/ });

async function renderDetails() {
  renderWithClient(<DetailsScreen />);
  await screen.findByRole('heading', { name: 'Your details' });
}

async function fillIn(user: ReturnType<typeof userEvent.setup>) {
  await user.type(field('Full name'), 'Jane Test');
  await user.type(field('Email'), 'test@example.com');
  await user.type(field('Mobile phone'), '+1 (555) 014-2290');
}

describe('DetailsScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = `booking=${TEST_BOOKING_ID}`;
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getBooking).mockResolvedValue(makeBooking());
    mockSave.mockResolvedValue(makeBooking({ detailsComplete: true }));
  });

  it('shows the held time with its timer, and a way to change it', async () => {
    renderWithClient(<DetailsScreen />);

    expect(screen.getByRole('status', { name: 'Loading your booking' })).toBeInTheDocument();
    await screen.findByRole('heading', { name: 'Your details' });
    const summary = screen.getByRole('region', { name: 'Your consultation' });
    expect(summary).toHaveTextContent('Fit Consultation · Mon, Nov 23 · 9:00 AM ET');
    expect(summary).toHaveTextContent(/Held · \d:\d\d/);
    expect(screen.getByRole('link', { name: 'Change' })).toHaveAttribute('href', TIME_HREF);
    expect(screen.getByRole('link', { name: /Back/ })).toHaveAttribute('href', TIME_HREF);
    expect(screen.getByText(/No password needed/)).toBeInTheDocument();
  });

  it('links the terms and privacy policy without a HIPAA claim (user)', async () => {
    await renderDetails();

    expect(screen.getByRole('link', { name: 'Terms' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Privacy Policy' })).toBeInTheDocument();
    expect(screen.queryByText(/HIPAA/)).not.toBeInTheDocument();
  });

  it('saves the details in the format the API wants, then goes to payment', async () => {
    const user = userEvent.setup();
    await renderDetails();

    await fillIn(user);
    await user.click(submit());

    expect(mockSave).toHaveBeenCalledWith(TEST_BOOKING_ID, {
      fullName: 'Jane Test',
      email: 'test@example.com',
      phone: '+15550142290',
    });
    await waitFor(() =>
      expect(mockPush).toHaveBeenCalledWith(`/book/payment?booking=${TEST_BOOKING_ID}`),
    );
  });

  it('checks each field before saving, and focuses the first problem', async () => {
    const user = userEvent.setup();
    await renderDetails();

    await user.type(field('Mobile phone'), '555 01');
    await user.click(submit());

    expect(field('Full name')).toHaveAccessibleDescription('Enter your full name.');
    expect(field('Full name')).toHaveFocus();
    expect(field('Email')).toHaveAccessibleDescription('Enter your email address.');
    expect(field('Mobile phone')).toHaveAccessibleDescription(
      /^Your country code, then the number\. For your sign-in code and appointment reminders\. Enter a valid mobile number, including the country code\.$/,
    );
    expect(mockSave).not.toHaveBeenCalled();

    await user.type(field('Full name'), 'J');
    expect(field('Full name')).not.toHaveAccessibleDescription(/Enter/);
  });

  it('rejects a number too short to be real', async () => {
    const user = userEvent.setup();
    await renderDetails();

    await user.type(field('Mobile phone'), '+1 555');
    await user.click(submit());

    expect(field('Mobile phone')).toHaveAccessibleDescription(
      /Enter a valid mobile number, including the country code\./,
    );
  });

  it('shows the API’s own field errors under the fields', async () => {
    const user = userEvent.setup();
    mockSave.mockRejectedValue(
      new ApiError(400, {
        code: 'validation_failed',
        errors: [{ field: 'email', message: 'Enter a valid email' }],
      }),
    );
    await renderDetails();

    await fillIn(user);
    await user.click(submit());

    expect(await screen.findByText('Enter a valid email')).toBeInTheDocument();
    expect(field('Email')).toHaveFocus();
    expect(screen.queryByText("We couldn't save your details")).not.toBeInTheDocument();
  });

  it('says when saving failed for another reason', async () => {
    const user = userEvent.setup();
    mockSave.mockRejectedValue(new TypeError('Failed to fetch'));
    await renderDetails();

    await fillIn(user);
    await user.click(submit());

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't save your details");
    expect(mockPush).not.toHaveBeenCalled();
  });

  it('asks them to pick again when the hold ended while saving', async () => {
    const user = userEvent.setup();
    mockSave.mockRejectedValue(new ApiError(409, { code: 'booking_not_held' }));
    await renderDetails();

    await fillIn(user);
    await user.click(submit());

    expect(await screen.findByText('Your hold ended')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a time again' })).toHaveAttribute(
      'href',
      TIME_HREF,
    );
    expect(submit()).toBeDisabled();
  });

  it('shows an ended hold, keeping the profile route', async () => {
    mockSearch = `booking=${TEST_BOOKING_ID}&from=profile`;
    jest.mocked(getBooking).mockResolvedValue(makeBooking({ status: 'expired', hold: null }));
    await renderDetails();

    expect(screen.getByText('Hold ended')).toBeInTheDocument();
    expect(screen.getByText('Your hold ended')).toBeInTheDocument();
    expect(submit()).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Change' })).toHaveAttribute(
      'href',
      `${TIME_HREF}&from=profile`,
    );
  });

  it('fills in a member’s details and skips the password note', async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    await renderDetails();

    expect(field('Full name')).toHaveValue('Jane Test');
    expect(field('Email')).toHaveValue('test@example.com');
    // The "+" is part of the field, not its text.
    expect(field('Mobile phone')).toHaveValue('15550142290');
    expect(screen.queryByText(/No password needed/)).not.toBeInTheDocument();
  });

  it('keeps details already saved on the booking', async () => {
    jest.mocked(getBooking).mockResolvedValue(
      makeBooking({
        details: { fullName: 'Jane Booked', email: 'booked@example.com', phone: '+2348031234567' },
      }),
    );
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    await renderDetails();

    expect(field('Full name')).toHaveValue('Jane Booked');
    expect(field('Mobile phone')).toHaveValue('2348031234567');
  });

  it('lets people try again when the booking fails to load', async () => {
    const user = userEvent.setup();
    jest.mocked(getBooking).mockRejectedValueOnce(new ApiError(500, {}));
    renderWithClient(<DetailsScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your booking");
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Your details' })).toBeInTheDocument();
  });

  it("says when the booking isn't there, or isn't theirs", async () => {
    jest.mocked(getBooking).mockRejectedValue(new ApiError(404, { code: 'booking_not_found' }));
    renderWithClient(<DetailsScreen />);

    expect(await screen.findByText("We couldn't find this booking")).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'log in' })).toHaveAttribute(
      'href',
      `/login?next=${encodeURIComponent(`/book/details?booking=${TEST_BOOKING_ID}`)}`,
    );
  });

  it('sends people without a booking to pick a time', () => {
    mockSearch = '';
    renderWithClient(<DetailsScreen />);

    expect(screen.getByText('Pick a time first')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Pick a time' })).toHaveAttribute('href', '/book/time');
    expect(getBooking).not.toHaveBeenCalled();
  });
});
