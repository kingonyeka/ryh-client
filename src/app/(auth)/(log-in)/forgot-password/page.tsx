import type { Metadata } from 'next';

import { AuthCard } from '@/components/ui/AuthCard';
import { ForgotPasswordForm, RedirectIfSignedIn } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Reset your password',
};

// FP·01
export default function ForgotPasswordPage() {
  return (
    <AuthCard
      eyebrow={['Log in', 'Reset password']}
      separator="/"
      title="Reset your password"
      description="Enter the email you signed up with. We'll send a link to choose a new password. It works for 30 minutes."
      isTall
    >
      <RedirectIfSignedIn />
      <ForgotPasswordForm />
    </AuthCard>
  );
}
