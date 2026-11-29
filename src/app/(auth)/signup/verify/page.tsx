import type { Metadata } from 'next';

import { VerifyCodeStep } from '@/features/signup';

export const metadata: Metadata = {
  title: "Verify it's you",
};

export default function SignupVerifyPage() {
  return <VerifyCodeStep />;
}
