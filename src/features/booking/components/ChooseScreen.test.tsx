import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getProducts } from '@/features/checkout';
import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { getProgram } from '@/features/enrollment';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { getConsultationTypes } from '../api';
import { TEST_PROGRAM, TEST_TYPES } from '../test-data';

import { ChooseScreen } from './ChooseScreen';

const mockReplace = jest.fn();
let mockSearch = '';

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace, push: jest.fn() }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/features/checkout/api', () => ({ getProducts: jest.fn() }));
jest.mock('@/features/enrollment/api', () => ({ getProgram: jest.fn() }));
jest.mock('../api', () => ({ getConsultationTypes: jest.fn() }));

const sidebar = () => screen.getByRole('complementary');

describe('ChooseScreen', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(null);
    jest.mocked(getConsultationTypes).mockResolvedValue(TEST_TYPES);
    jest.mocked(getProducts).mockResolvedValue(TEST_PRODUCTS);
    jest.mocked(getProgram).mockResolvedValue(TEST_PROGRAM);
  });

  it('groups the options, with the Fit Consultation picked at first', async () => {
    renderWithClient(<ChooseScreen />);

    expect(screen.getByRole('status', { name: 'Loading the options' })).toBeInTheDocument();
    const fit = await screen.findByRole('radio', { name: /Metabolic Reset Fit Consultation/ });
    expect(fit).toBeChecked();
    expect(screen.getByRole('region', { name: '1-to-1 consultations' })).toBeInTheDocument();
    expect(screen.getByText('· 15 places per cohort', { exact: false })).toBeInTheDocument();
    expect(screen.getAllByRole('radio')).toHaveLength(5);

    expect(
      within(sidebar()).getByRole('heading', { name: 'Metabolic Reset Fit Consultation' }),
    ).toBeInTheDocument();
    expect(within(sidebar()).getByText('$149 off')).toBeInTheDocument();
    expect(within(sidebar()).getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
  });

  it('shows the consultations alone for "Book a consultation" (newest fixes)', async () => {
    const user = userEvent.setup();
    mockSearch = 'only=consultations&option=reset';
    renderWithClient(<ChooseScreen />);

    const group = await screen.findByRole('radiogroup', { name: 'Choose your consultation' });
    expect(await within(group).findAllByRole('radio')).toHaveLength(2);
    expect(screen.queryByRole('region', { name: 'Live program' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Courses' })).not.toBeInTheDocument();
    // A pick that isn't a consultation falls back to the first one.
    expect(screen.getByRole('radio', { name: /Metabolic Reset Fit Consultation/ })).toBeChecked();

    await user.click(screen.getByRole('radio', { name: /Strategy/ }));
    expect(mockReplace).toHaveBeenCalledWith('?only=consultations&option=strategy', {
      scroll: false,
    });
  });

  it('keeps the pick in the URL', async () => {
    const user = userEvent.setup();
    renderWithClient(<ChooseScreen />);

    await user.click(await screen.findByRole('radio', { name: /12-Week Metabolic Reset/ }));

    expect(mockReplace).toHaveBeenCalledWith('?option=reset', { scroll: false });
  });

  it('sends a signed-out visitor to the safety check before the program', async () => {
    mockSearch = 'option=reset';
    renderWithClient(<ChooseScreen />);

    expect(await screen.findByRole('radio', { name: /12-Week Metabolic Reset/ })).toBeChecked();
    expect(within(sidebar()).getByText('Choose your cohort')).toBeInTheDocument();
    expect(within(sidebar()).getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/enroll/check',
    );
  });

  it('sends a member straight to the cohorts', async () => {
    mockSearch = 'option=reset';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<ChooseScreen />);

    await screen.findByRole('radio', { name: /12-Week Metabolic Reset/ });
    expect(await within(sidebar()).findByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/enroll/cohort',
    );
  });

  it('sends the courses to the courses page, and offers the assessment', async () => {
    mockSearch = 'option=course';
    renderWithClient(<ChooseScreen />);

    await screen.findByRole('radio', { name: /^Complete Course/ });
    expect(within(sidebar()).getByRole('link', { name: 'Continue' })).toHaveAttribute(
      'href',
      '/courses',
    );
    expect(screen.getByRole('link', { name: 'Take the free assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
  });

  it('falls back to the first option for an unknown pick', async () => {
    mockSearch = 'option=nope';
    renderWithClient(<ChooseScreen />);

    expect(await screen.findByRole('radio', { name: /Fit Consultation/ })).toBeChecked();
  });

  it('lets people try again when loading fails', async () => {
    const user = userEvent.setup();
    jest.mocked(getProducts).mockRejectedValueOnce(new TypeError('Failed to fetch'));
    renderWithClient(<ChooseScreen />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load the options");
    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findAllByRole('radio')).toHaveLength(5);
  });
});
