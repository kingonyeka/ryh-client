import type { Metadata } from 'next';

import { AccountClosing } from '@/features/account-deletion';

export const metadata: Metadata = {
  title: 'Your account is closing',
};

// DA·04. Opened after deleting the account only; anyone else is sent to log in.
export default function AccountClosingPage() {
  return <AccountClosing />;
}
