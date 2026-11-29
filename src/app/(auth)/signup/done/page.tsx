import type { Metadata } from 'next';

import { AccountReadyStep } from '@/features/signup';

export const metadata: Metadata = {
  title: 'Account ready',
};

export default function SignupDonePage() {
  return <AccountReadyStep />;
}
