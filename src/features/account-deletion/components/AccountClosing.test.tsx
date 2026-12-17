import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';

import { ACCOUNT_QUERY_KEY } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';

import { leaveClosingNotice, type ClosingNotice } from '../closing-notice';
import { AccountClosing } from './AccountClosing';

const mockRedirect = jest.fn((path: string) => {
  throw new Error(`redirect ${path}`);
});
jest.mock('next/navigation', () => ({ redirect: (path: string) => mockRedirect(path) }));

const NOTICE: ClosingNotice = {
  scheduledFor: '2027-01-13T15:00:00.000Z',
  sentTo: 't•••@example.com',
  timeZone: 'America/New_York',
};

function renderClosing(queryClient: QueryClient) {
  return render(
    <QueryClientProvider client={queryClient}>
      <AccountClosing />
    </QueryClientProvider>,
  );
}

describe('AccountClosing', () => {
  it('gives the date and the way back, and forgets the member (DA·04)', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(ACCOUNT_QUERY_KEY, TEST_ACCOUNT);
    queryClient.setQueryData(['reports'], 'private');
    leaveClosingNotice(queryClient, NOTICE);
    const { rerender } = renderClosing(queryClient);

    const title = { level: 1, name: 'Your account will be deleted on 13 Jan 2027' };
    expect(screen.getByRole('heading', title)).toBeVisible();
    // Logging in alone doesn't cancel it.
    expect(
      screen.getByText(/Log in before 13 Jan 2027 and choose/, { exact: false }),
    ).toHaveTextContent('emailed a confirmation to t•••@example.com');
    expect(screen.getByText('Keep my account')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Log in to keep my account' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(screen.getByRole('link', { name: 'Back to the website' })).toHaveAttribute('href', '/');

    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toBeNull();
    expect(queryClient.getQueryCache().getAll()).toHaveLength(1);
    // Still there while the page is open.
    rerender(
      <QueryClientProvider client={queryClient}>
        <AccountClosing />
      </QueryClientProvider>,
    );
    expect(screen.getByRole('heading', title)).toBeVisible();
  });

  it('names the same day as the email, in the time zone of the account', () => {
    const queryClient = new QueryClient();
    // Still the 13th in New York, already the 14th in Lagos.
    const scheduledFor = '2027-01-14T01:00:00.000Z';
    leaveClosingNotice(queryClient, { ...NOTICE, scheduledFor });
    renderClosing(queryClient);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('13 Jan 2027');
  });

  it('goes to log in after a reload or on a direct visit', () => {
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => renderClosing(new QueryClient())).toThrow('redirect /login');
  });
});
