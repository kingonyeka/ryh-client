'use client';

import { createContext, useCallback, useMemo, useState, type ReactNode } from 'react';

import type { SignupState } from '../types';

export type SignupContextValue = {
  state: SignupState;
  update: (patch: SignupState) => void;
};

export const SignupContext = createContext<SignupContextValue | null>(null);

/**
 * Holds the sign-up data in memory only, so a refresh clears it (no personal data in storage
 * or the URL). Lives in the /signup layout so it survives moving between steps.
 */
export function SignupProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SignupState>({});
  const update = useCallback((patch: SignupState) => {
    setState((previous) => ({ ...previous, ...patch }));
  }, []);
  const value = useMemo(() => ({ state, update }), [state, update]);

  return <SignupContext value={value}>{children}</SignupContext>;
}
