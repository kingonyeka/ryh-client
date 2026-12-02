import type { Metadata } from 'next';

import { SignInLinkLanding } from '@/features/auth';

export const metadata: Metadata = {
  title: 'Signing you in',
};

type SignInLinkPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

// Opened from the sign-in link email: /auth/sign-in-link?token=… (identity's link format).
export default async function SignInLinkPage({ searchParams }: SignInLinkPageProps) {
  const { token } = await searchParams;
  return (
    <SignInLinkLanding token={typeof token === 'string' && token !== '' ? token : undefined} />
  );
}
