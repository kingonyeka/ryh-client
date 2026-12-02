import { renderHook } from '@testing-library/react';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { LoginProvider } from '../components/LoginProvider';
import { useLoginState, useRequiredLoginState } from './useLoginState';

jest.mock('next/navigation', () => ({ redirect: jest.fn() }));

const mockRedirect = jest.mocked(redirect);

function wrapper({ children }: { children: ReactNode }) {
  return <LoginProvider>{children}</LoginProvider>;
}

describe('useLoginState', () => {
  it('fails loudly when used outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useLoginState())).toThrow(
      'useLoginState must be used inside <LoginProvider>.',
    );

    jest.mocked(console.error).mockRestore();
  });

  it('sends the visitor back to log in when the email is missing', () => {
    mockRedirect.mockReset();

    renderHook(() => useRequiredLoginState(['email']), { wrapper });

    expect(mockRedirect).toHaveBeenCalledWith('/login');
  });
});
