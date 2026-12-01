import type { Metadata } from 'next';

import { DetailsForm, SignupCard, SocialSignupButtons } from '@/features/signup';

export const metadata: Metadata = {
  title: 'Create your account',
};

export default function SignupDetailsPage() {
  return (
    <SignupCard
      eyebrow={['Step 1 of 3', 'Your details']}
      title="Create your account"
      description="Sign up with Google or Apple, or use your email and mobile number."
      isTall
    >
      <SocialSignupButtons />
      <DetailsForm />
    </SignupCard>
  );
}
