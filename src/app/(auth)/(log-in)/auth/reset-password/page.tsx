import type { Metadata } from 'next';

import { ResetPassword } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Reset your password',
};

type ResetPasswordPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// FP·04–06. Opened from the reset email: /auth/reset-password?token=… (identity's link format).
export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const { token } = await searchParams;
  return <ResetPassword token={typeof token === 'string' && token !== '' ? token : undefined} />;
}
