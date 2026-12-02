import type { SessionUser } from '@/lib/auth';

/** Shown on home after logging in with a password or an emailed link (placeholder copy). */
export function welcomeBackToast(user: Pick<SessionUser, 'firstName'>) {
  return {
    title: `Welcome back, ${user.firstName}`,
    description: "You're logged in.",
  };
}
