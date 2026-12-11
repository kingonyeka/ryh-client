import { waitFor } from '@testing-library/react';

import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { RedirectIfSignedIn } from './RedirectIfSignedIn';

const mockReplace = jest.fn();

jest.mock('next/navigation', () => ({ useRouter: () => ({ replace: mockReplace }) }));
// Session restore itself is covered in src/lib/auth/account.test.ts.
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));

const mockGetCurrentAccount = jest.mocked(getCurrentAccount);

describe('RedirectIfSignedIn', () => {
  beforeEach(() => {
    mockReplace.mockReset();
    mockGetCurrentAccount.mockReset();
  });

  it('sends a signed-in member home', async () => {
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<RedirectIfSignedIn />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/home'));
  });

  it('sends them to ?next= instead, when it is on this site', async () => {
    window.history.pushState({}, '', '/login?next=%2Fenroll%2Fcohort');
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<RedirectIfSignedIn />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/enroll/cohort'));
    window.history.pushState({}, '', '/');
  });

  it('ignores a ?next= that leaves the site', async () => {
    window.history.pushState({}, '', '/login?next=https%3A%2F%2Fevil.example');
    mockGetCurrentAccount.mockResolvedValue(TEST_ACCOUNT);
    renderWithClient(<RedirectIfSignedIn />);

    await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/home'));
    window.history.pushState({}, '', '/');
  });

  it.each([
    ['signed out', () => mockGetCurrentAccount.mockResolvedValue(null)],
    ['the check fails', () => mockGetCurrentAccount.mockRejectedValue(new TypeError('offline'))],
  ])('leaves the page alone when %s', async (_case, arrange) => {
    arrange();
    renderWithClient(<RedirectIfSignedIn />);

    await waitFor(() => expect(mockGetCurrentAccount).toHaveBeenCalled());
    // Let the answer settle before checking nothing happened.
    await new Promise((resolve) => setTimeout(resolve, 0));
    expect(mockReplace).not.toHaveBeenCalled();
  });
});
