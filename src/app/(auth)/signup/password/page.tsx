import type { Metadata } from 'next';

import { PasswordStep } from '@/features/signup';

export const metadata: Metadata = {
  title: 'Create a password',
};

export default function SignupPasswordPage() {
  return <PasswordStep />;
}
