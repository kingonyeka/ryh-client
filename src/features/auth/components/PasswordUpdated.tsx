'use client';

import { Alert } from '@/components/ui/Alert';
import { AuthCard } from '@/components/ui/AuthCard';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useToast } from '@/components/ui/ToastProvider';
import { maskEmail } from '@/lib/mask-email';

import { LOGIN_ROUTES } from '../constants';

/** FP·06: done; every device was signed out, so log in again with the new password. */
export function PasswordUpdated({ email }: { email: string }) {
  const toast = useToast();

  function handleLogIn() {
    // FP·07 draws no toast; placeholder copy from flow.md until the design arrives.
    toast.show({ title: 'Password updated', description: 'Log in with your new password.' });
  }

  return (
    <AuthCard
      // Plain text here: the screen's own Log in button (with its toast) is the way back.
      eyebrow={['Log in', 'Reset password']}
      separator="/"
      title="Password updated"
      description="You can now log in with your new password. For your safety, we signed you out on other devices."
      isTall
    >
      <Alert tone="success" title="All done" className="mt-5">
        We emailed a confirmation to {maskEmail(email)}.
      </Alert>
      <ButtonLink
        href={LOGIN_ROUTES.login}
        onClick={handleLogIn}
        isFullWidth
        className="mt-5 justify-start px-4 md:justify-center"
      >
        Log in
      </ButtonLink>
    </AuthCard>
  );
}
