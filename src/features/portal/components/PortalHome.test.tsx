import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { setAccessToken, type Account } from '@/lib/auth';
import { renderWithClient } from '@/test/render';

import { getCurrentAccount } from '../api';
import { PortalHome } from './PortalHome';

const mockPush = jest.fn();
const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));

// Session restore itself is covered in ../api.test.ts.
jest.mock('../api', () => ({ getCurrentAccount: jest.fn() }));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

const ACCOUNT: Account = {
  id: 'user-1',
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '+15550142290',
  emailVerified: true,
  phoneVerified: true,
  createdAt: '2026-12-01T10:00:00.000Z',
  hasPassword: true,
};

describe('PortalHome', () => {
  beforeEach(() => {
    setAccessToken(null);
    mockPush.mockReset();
    mockReplace.mockReset();
    mockGetCurrentAccount.mockReset();
  });

  it('greets the signed-in person by first name once the account loads', async () => {
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
    renderWithClient(<PortalHome />);

    expect(screen.getByText('Loading your account…')).toHaveAttribute('role', 'status');
    expect(await screen.findByRole('heading', { level: 1, name: 'Welcome, Jane' })).toBeVisible();
    expect(screen.queryByText('Loading your account…')).not.toBeInTheDocument();
  });

  it('sends signed-out visitors to log in', async () => {
    mockGetCurrentAccount.mockResolvedValue(null);
    renderWithClient(<PortalHome />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/login'));
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument();
  });

  it('offers to try again when the account cannot be loaded', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockRejectedValueOnce(new TypeError('Failed to fetch'));
    mockGetCurrentAccount.mockResolvedValueOnce(ACCOUNT);
    renderWithClient(<PortalHome />);

    expect(await screen.findByRole('alert')).toHaveTextContent("We couldn't load your account");
    expect(screen.queryByText('Failed to fetch')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try again' }));

    expect(await screen.findByRole('heading', { name: 'Welcome, Jane' })).toBeVisible();
  });

  it("shows today's date once the account loads", async () => {
    jest.useFakeTimers({ now: new Date('2026-11-28T12:00:00'), advanceTimers: true });
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
    renderWithClient(<PortalHome />);

    expect(await screen.findByText('Saturday, 28 November')).toBeVisible();
    jest.useRealTimers();
  });

  it('starts a new member with the assessment, empty cards and a help bar', async () => {
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
    renderWithClient(<PortalHome />);

    const hero = await screen.findByRole('region', {
      name: 'Start with your free metabolic assessment',
    });
    expect(within(hero).getByText('Free · 2 minutes')).toBeVisible();
    expect(within(hero).getByRole('list', { name: 'How the assessment works' })).toHaveTextContent(
      'Answer 12 questionsAbout 2 minutes',
    );
    expect(within(hero).getAllByRole('listitem')).toHaveLength(3);

    const consultations = screen.getByRole('region', { name: 'Consultations' });
    expect(within(consultations).getByRole('heading', { level: 3 })).toHaveTextContent(
      'No consultations booked yet',
    );
    expect(consultations).toHaveTextContent('From $149 · 30 or 75 min');

    const courses = screen.getByRole('region', { name: 'Courses' });
    expect(courses).toHaveTextContent("You haven't started a course yet");
    expect(courses).toHaveTextContent('From $97 · first lesson free');

    expect(screen.getByRole('region', { name: 'Help getting started' })).toHaveTextContent(
      "Not sure where to start? Dr. Dieter's team answers questions within a day.",
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('marks every call to action as coming soon, and nothing happens on click', async () => {
    const user = userEvent.setup();
    mockGetCurrentAccount.mockResolvedValue(ACCOUNT);
    renderWithClient(<PortalHome />);
    await screen.findByRole('heading', { name: 'Welcome, Jane' });

    const actions = [
      ...screen.getAllByRole('button', { name: 'Take the free assessment (coming soon)' }),
      screen.getByRole('button', { name: 'Book a consultation (coming soon)' }),
      screen.getByRole('button', { name: 'Browse courses (coming soon)' }),
    ];
    expect(actions).toHaveLength(4);
    for (const action of actions) {
      expect(action).toHaveAttribute('aria-disabled', 'true');
      await user.click(action);
    }
    expect(mockPush).not.toHaveBeenCalled();
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
