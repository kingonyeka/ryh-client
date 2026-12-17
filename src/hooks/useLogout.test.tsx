import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { getGuestSession, setGuestSession } from '@/features/checkout';
import { ACCOUNT_QUERY_KEY, logout } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { renderWithClient } from '@/test/render';

import { useLogout } from './useLogout';

const mockPush = jest.fn();
jest.mock('next/navigation', () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock('@/lib/auth', () => ({ ...jest.requireActual('@/lib/auth'), logout: jest.fn() }));

const PRIVATE_KEYS = [
  ['bookings'],
  ['booking', 'b1'],
  ['orders'],
  ['order', 'o1'],
  ['receipt', 'o1', 'p1'],
  ['reports'],
  ['messages'],
  ['messages', 'conversation', 'c1'],
  ['coaching', 'me'],
  ['credits'],
  ['assessment', 'latest'],
  // Not thought of yet: forgotten all the same.
  ['some-new-feature'],
];

function LogoutButton() {
  const { mutate } = useLogout();
  return <button onClick={() => mutate()}>Log out</button>;
}

describe('useLogout', () => {
  it.each([
    ['works', () => Promise.resolve()],
    ["can't reach the server", () => Promise.reject(new TypeError('Failed to fetch'))],
  ])("leaves none of the member's data behind when it %s", async (_when, answer) => {
    jest.mocked(logout).mockImplementation(answer);
    const user = userEvent.setup();
    const { queryClient } = renderWithClient(<LogoutButton />);
    act(() => {
      queryClient.setQueryData(ACCOUNT_QUERY_KEY, TEST_ACCOUNT);
      PRIVATE_KEYS.forEach((key) => queryClient.setQueryData(key, 'private'));
      queryClient.setQueryData(['products'], 'public');
    });
    setGuestSession({ assessmentId: 'a1' });

    await user.click(screen.getByRole('button', { name: 'Log out' }));

    await waitFor(() => expect(mockPush).toHaveBeenCalledWith('/login'));
    expect(PRIVATE_KEYS.filter((key) => queryClient.getQueryData(key))).toEqual([]);
    expect(queryClient.getQueryData(ACCOUNT_QUERY_KEY)).toBeNull();
    expect(queryClient.getQueryData(['products'])).toBe('public');
    expect(getGuestSession()).toEqual({});
  });
});
