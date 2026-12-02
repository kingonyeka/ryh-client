import type { SessionUser } from '@/lib/auth';
import { getFirstName } from '@/lib/names';

/** Shown on home after logging in with a password or an emailed link (placeholder copy). */
export function welcomeBackToast(user: Pick<SessionUser, 'fullName'>) {
  return {
    title: `Welcome back, ${getFirstName(user.fullName)}`,
    description: "You're logged in.",
  };
}
