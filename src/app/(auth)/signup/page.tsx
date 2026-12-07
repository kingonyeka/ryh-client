import type { Metadata } from 'next';

import { AuthCard } from '@/components/ui/AuthCard';
import { SocialButtons } from '@/components/ui/SocialButtons';
import { env } from '@/env';
import { GoogleSignInButton, RedirectIfSignedIn } from '@/features/auth';
import { DetailsForm } from '@/features/signup';

export const metadata: Metadata = {
  title: 'Create your account',
};

export default function SignupDetailsPage() {
  return (
    <AuthCard
      eyebrow={['Step 1 of 3', 'Your details']}
      progress={{ current: 1, total: 3 }}
      title="Create your account"
      description="Sign up with Google or Apple, or use your email."
      isTall
    >
      <RedirectIfSignedIn />
      <SocialButtons
        verb="Sign up"
        google={
          env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ? (
            <GoogleSignInButton clientId={env.NEXT_PUBLIC_GOOGLE_CLIENT_ID} verb="Sign up" />
          ) : undefined
        }
      />
      <DetailsForm />
    </AuthCard>
  );
}
