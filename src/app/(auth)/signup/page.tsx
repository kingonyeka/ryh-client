import type { Metadata } from 'next';

import { AuthCard } from '@/components/ui/AuthCard';
import { SocialButtons } from '@/components/ui/SocialButtons';
import { RedirectIfSignedIn } from '@/features/auth';
import { DetailsForm } from '@/features/signup';

export const metadata: Metadata = {
  title: 'Create your account',
};

export default function SignupDetailsPage() {
  return (
    <AuthCard
      eyebrow={['Step 1 of 3', 'Your details']}
      title="Create your account"
      description="Sign up with Google or Apple, or use your email and mobile number."
      isTall
    >
      <RedirectIfSignedIn />
      <SocialButtons verb="Sign up" />
      <DetailsForm />
    </AuthCard>
  );
}
