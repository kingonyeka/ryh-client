import type { Metadata } from 'next';

import { AuthCard } from '@/components/ui/AuthCard';
import { ForgotPasswordForm, RedirectIfSignedIn, LOG_IN_CRUMB } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Reset your password',
};

// FP·01
export default function ForgotPasswordPage() {
  return (
    <AuthCard
      eyebrow={[LOG_IN_CRUMB, 'Reset password']}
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
