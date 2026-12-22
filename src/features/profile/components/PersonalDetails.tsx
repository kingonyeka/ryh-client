import { useId } from 'react';

import { LockIcon } from '@/components/ui/icons';
import type { Account } from '@/lib/auth';
import { maskEmail } from '@/lib/mask-email';

import { maskPhone } from '@/lib/mask-phone';

import { ChangeContactButton } from './contact-change/ChangeContactButton';
import { VerifiedField } from './VerifiedField';

/**
 * P2·45 Personal details: name, email and mobile. Names aren't editable (user); email and mobile
 * change through a dialog with a code sent to the new one (not designed).
 */
export function PersonalDetails({ account }: { account: Account }) {
  const headingId = useId();

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-lg border border-border bg-background px-4 pt-3 pb-5 md:px-5"
    >
      <h2 id={headingId} className="text-title font-bold text-heading">
        Personal details
      </h2>
      <p className="text-body text-muted">Name, email and mobile number</p>

      <div className="mt-3 grid gap-6 md:grid-cols-2 md:px-1">
        <VerifiedField label="First name" value={account.firstName} />
        <VerifiedField label="Last name" value={account.lastName} />
        <VerifiedField
          label="Email"
          value={maskEmail(account.email)}
          isVerified={account.emailVerified}
          action={<ChangeContactButton kind="email" hasCurrent />}
        />
        <VerifiedField
          label="Mobile phone"
          value={account.phone ? maskPhone(account.phone) : null}
          isVerified={account.phoneVerified}
          action={<ChangeContactButton kind="phone" hasCurrent={Boolean(account.phone)} />}
        />
      </div>

      <p className="mt-11 flex items-center gap-2 text-body-sm text-muted md:px-1">
        <LockIcon className="size-4 text-success-500" />
        Only you and your care team can see this.
      </p>
    </section>
  );
}
