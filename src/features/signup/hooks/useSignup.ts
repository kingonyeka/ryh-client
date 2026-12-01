'use client';

import { use } from 'react';

import { SignupContext } from '../components/SignupProvider';

export function useSignup() {
  const context = use(SignupContext);
  if (!context) {
    throw new Error('useSignup must be used inside <SignupProvider>.');
  }
  return context;
}
