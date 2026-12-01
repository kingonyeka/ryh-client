import { renderHook } from '@testing-library/react';

import { useSignup } from './useSignup';

describe('useSignup', () => {
  it('fails loudly when used outside the provider', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() => renderHook(() => useSignup())).toThrow(
      'useSignup must be used inside <SignupProvider>.',
    );

    jest.mocked(console.error).mockRestore();
  });
});
