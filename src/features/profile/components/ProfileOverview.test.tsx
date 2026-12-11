import { screen } from '@testing-library/react';

import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { ProfileOverview } from './ProfileOverview';

jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(() => new Promise(() => {})),
}));

function renderOverview(account: typeof TEST_ACCOUNT | undefined) {
  const view = renderWithClient(<ProfileOverview />);
  if (account) view.queryClient.setQueryData(ACCOUNT_QUERY_KEY, account);
  return view;
}

describe('ProfileOverview', () => {
  it('shows the summary and personal details for the signed-in member', async () => {
    renderOverview(TEST_ACCOUNT);

    const summary = await screen.findByRole('region', { name: 'Your profile' });
    expect(summary).toHaveTextContent('Jane Test');
    // TEST_ACCOUNT was created on 1 Dec 2026, New York time.
    expect(summary).toHaveTextContent('Patient since Dec 2026');
    expect(screen.getByRole('button', { name: 'Change photo' })).toBeEnabled();
    expect(screen.getByRole('heading', { name: 'Personal details' })).toBeVisible();
  });

  it('adds the 12-week program they joined', async () => {
    renderOverview({
      ...TEST_ACCOUNT,
      programme: {
        name: '12-Week Metabolic Reset',
        cohort: 'Spring 2027 cohort',
        status: 'active',
        startsOn: '2027-03-01',
      },
    });

    const summary = await screen.findByRole('region', { name: 'Your profile' });
    expect(summary).toHaveTextContent('Patient since Dec 2026 · 12-Week Metabolic Reset');
  });

  it('dates "Patient since" in the member\'s time zone', async () => {
    // 00:30 UTC on 1 Dec is still 30 Nov in New York.
    renderOverview({ ...TEST_ACCOUNT, createdAt: '2026-12-01T00:30:00.000Z' });
    expect(await screen.findByText('Patient since Nov 2026')).toBeVisible();
  });

  it('accepts an account without a time zone', async () => {
    renderOverview({ ...TEST_ACCOUNT, timeZone: null, createdAt: '2026-06-15T12:00:00.000Z' });
    expect(await screen.findByText('Patient since Jun 2026')).toBeVisible();
  });

  it('shows nothing until the account has loaded', () => {
    renderOverview(undefined);
    expect(screen.queryByRole('region', { name: 'Your profile' })).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Personal details' })).not.toBeInTheDocument();
  });
});
