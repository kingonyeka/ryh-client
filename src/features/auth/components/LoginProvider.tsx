'use client';

import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';

import type { LoginState } from '../types';

export type LoginContextValue = {
  state: LoginState;
  update: (patch: LoginState) => void;
};

export const LoginContext = createContext<LoginContextValue | null>(null);

/**
 * Holds what /login hands to the next screen (the email a link went to) in memory only, so a
 * refresh clears it: no personal data in storage or the URL. Lives in the (log-in) layout.
 */
export function LoginProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<LoginState>({});
  const update = useCallback((patch: LoginState) => {
    setState((previous) => ({ ...previous, ...patch }));
  }, []);
  const value = useMemo(() => ({ state, update }), [state, update]);

  return <LoginContext value={value}>{children}</LoginContext>;
}
