import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getLatestAssessment, getProfile } from '@/features/assessment/api';
import { makeProfile } from '@/features/assessment/test-data';
import { clearGuestSession, getProducts, setGuestSession } from '@/features/checkout';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getConsultationTypes, joinConsultationWaitlist } from '../api';
import { TEST_TYPES } from '../test-data';
import { ChooseFrame } from './ChooseParts';
import { ChooseScreen } from './ChooseScreen';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(mockSearch),
  usePathname: () => '/book',
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getProducts: jest.fn() }));
jest.mock('@/features/assessment/api', () => ({
  getProfile: jest.fn(),
  getLatestAssessment: jest.fn(),
}));
jest.mock('../api', () => ({
  getConsultationTypes: jest.fn(),
  joinConsultationWaitlist: jest.fn(),
}));

const sidebar = () => screen.getByRole('complementary');

function renderChoose() {
  return renderWithClient(
    <ChooseFrame>
      <ChooseScreen />
    </ChooseFrame>,
  );
}

describe('ChooseScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    clearGuestSession();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest
      .mocked(getConsultationTypes)
      .mockResolvedValue({ acceptingBookings: true, types: TEST_TYPES });
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getLatestAssessment).mockResolvedValue(null);
  });

  it('offers Fit and Strategy, with Fit picked and its credit (BK·01)', async () => {
    renderChoose();

    expect(screen.getByRole('heading', { level: 1, name: 'Choose a consultation' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Back to assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
    expect(screen.getByRole('status', { name: 'Loading the consultations' })).toBeInTheDocument();
    const fit = await screen.findByRole('radio', { name: /Fit Consultation/ });
    expect(fit).toBeChecked();
    expect(screen.getAllByRole('radio')).toHaveLength(2);
    expect(
      screen.getByText('Your $149 counts toward the 12-week Reset if you join within 90 days.'),
    ).toBeVisible();
    expect(screen.queryByText('Recommended for you')).not.toBeInTheDocument();

    const card = within(sidebar());
    expect(card.getByRole('heading', { name: 'Fit Consultation' })).toBeVisible();
    expect(card.getByText('30 min video call with Dr. Dieter')).toBeVisible();
    expect(card.getByText('$149.00 USD')).toBeVisible();
    expect(card.getByText('$149 off')).toBeVisible();
    expect(card.getByText('Check the summary and pay $149')).toBeVisible();
    expect(card.getByRole('link', { name: 'Continue · $149' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
  });

  it('picks Strategy in the address bar (BK·02)', async () => {
    const user = userEvent.setup();
    const { rerender } = renderChoose();

    await user.click(await screen.findByRole('radio', { name: /Strategy Consultation/ }));
    expect(mockReplace).toHaveBeenCalledWith('?option=strategy', { scroll: false });

    mockSearch = 'option=strategy';
    rerender(
      <ChooseFrame>
        <ChooseScreen />
      </ChooseFrame>,
    );
    const card = within(sidebar());
    expect(card.getByRole('heading', { name: 'Strategy Consultation' })).toBeVisible();
    expect(card.getByText('$397.00 USD')).toBeVisible();
    expect(card.queryByText(/off$/)).not.toBeInTheDocument();
    expect(card.getByRole('link', { name: 'Continue · $397' })).toHaveAttribute(
      'href',
      '/book/time?type=strategy',
    );
  });

  it("marks what this tab's assessment recommends, and goes back to its results", async () => {
    setGuestSession({ assessmentId: 'asm-1' });
    jest.mocked(getProfile).mockResolvedValue(
      makeProfile({
        recommendation: {
          primary: {
            slug: 'strategy-consultation',
            kind: 'consultation',
            title: 'Strategy',
            blurb: '…',
            reasons: ['Your answers point to a long-standing pattern.'],
          },
          alternatives: [],
        },
      }),
    );
    renderChoose();

    expect(await screen.findByText('Recommended for you')).toBeVisible();
    expect(
      screen.getByText('Based on your assessment: your answers point to a long-standing pattern.'),
    ).toBeVisible();
    // Their recommendation is picked first.
    expect(screen.getByRole('radio', { name: /Strategy Consultation/ })).toBeChecked();
    expect(getProfile).toHaveBeenCalledWith('asm-1');
    expect(screen.getByRole('link', { name: 'Back to your results' })).toHaveAttribute(
      'href',
      '/assessment/profile',
    );
  });

  it("uses a member's latest assessment", async () => {
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest.mocked(getLatestAssessment).mockResolvedValue({
      assessment: { id: 'asm-9' },
      profile: makeProfile(),
    });
    renderChoose();

    expect(await screen.findByText('Recommended for you')).toBeVisible();
    expect(screen.getByRole('radio', { name: /Fit Consultation/ })).toBeChecked();
  });

  it('greys the cards out and offers the waitlist while bookings are paused (BK·03)', async () => {
    const user = userEvent.setup();
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    jest
      .mocked(getConsultationTypes)
      .mockResolvedValue({ acceptingBookings: false, types: TEST_TYPES });
    jest.mocked(joinConsultationWaitlist).mockResolvedValue({
      id: 'w-1',
      email: TEST_ACCOUNT.email,
      visitType: 'strategy',
      position: 4,
    });
    renderChoose();

    expect(await screen.findByText("Dr. Dieter isn't taking new bookings right now")).toBeVisible();
    const cards = screen.getByRole('radiogroup', { name: 'Choose your consultation' });
    for (const radio of within(cards).getAllByRole('radio')) expect(radio).toBeDisabled();
    expect(screen.queryByRole('link', { name: /Continue/ })).not.toBeInTheDocument();

    const card = within(sidebar());
    expect(card.getByRole('heading', { name: 'Get the first open times' })).toBeVisible();
    expect(card.getByRole('radio', { name: 'Fit Consultation · $149' })).toBeChecked();
    expect(card.getByLabelText('Email')).toHaveValue(TEST_ACCOUNT.email);
    await user.click(card.getByRole('radio', { name: 'Strategy Consultation · $397' }));
    await user.click(card.getByRole('button', { name: 'Join the waitlist' }));

    expect(joinConsultationWaitlist).toHaveBeenCalledWith(
      { email: TEST_ACCOUNT.email, visitType: 'strategy', fullName: TEST_ACCOUNT.fullName },
      expect.anything(),
    );
    expect(await card.findByRole('heading', { name: "You're on the list" })).toBeVisible();
    expect(
      card.getByText(
        `We'll email ${TEST_ACCOUNT.email} the moment a time opens for the Strategy Consultation. You'll still choose your time then.`,
      ),
    ).toBeVisible();
  });

  it('checks the email, and says when bookings opened meanwhile', async () => {
    const user = userEvent.setup();
    jest
      .mocked(getConsultationTypes)
      .mockResolvedValue({ acceptingBookings: false, types: TEST_TYPES });
    jest
      .mocked(joinConsultationWaitlist)
      .mockRejectedValueOnce(new ApiError(409, { status: 409, code: 'bookings_open' }))
      .mockRejectedValueOnce(new ApiError(503, { status: 503 }));
    renderChoose();

    const join = await screen.findByRole('button', { name: 'Join the waitlist' });
    await user.click(join);
    expect(screen.getByText('Enter your email address.')).toBeVisible();
    expect(joinConsultationWaitlist).not.toHaveBeenCalled();

    await user.type(screen.getByLabelText('Email'), 'test@example.com');
    await user.click(join);
    expect(await screen.findByText('Bookings just opened again')).toBeVisible();
    // The types are asked for again, so the page goes back to Choose.
    expect(getConsultationTypes).toHaveBeenCalledTimes(2);

    await user.click(join);
    expect(await screen.findByText("We couldn't add you to the waitlist")).toBeVisible();
  });

  it('offers to try again when the consultations do not load', async () => {
    const user = userEvent.setup();
    jest.mocked(getConsultationTypes).mockRejectedValueOnce(new Error('offline'));
    renderChoose();

    expect(await screen.findByText("We couldn't load the consultations")).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('radio', { name: /Fit Consultation/ })).toBeChecked();
  });
});
