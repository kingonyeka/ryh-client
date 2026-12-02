import type { Metadata } from 'next';

import { AuthCard } from '@/components/ui/AuthCard';
import { LoginForm, RedirectIfSignedIn } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Log in',
};

export default function LoginPage() {
  return (
    <AuthCard
      eyebrow={['Log in']}
      separator="/"
      title="Log in"
      description="Choose how you'd like to log in."
      isTall
    >
      <RedirectIfSignedIn />
      <LoginForm />
    </AuthCard>
  );
}
