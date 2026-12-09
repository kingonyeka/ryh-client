import { Suspense } from 'react';

import { LockIcon } from '@/components/ui/icons';

import { CheckoutStepper } from './CheckoutStepper';
import { HeaderBar } from './HeaderBar';
import { HelpLink } from './HelpLink';

/** P2·09b–S6 header: logo, the checkout steps, Secure checkout and Help. */
export function CheckoutHeader() {
  return (
    <HeaderBar
      centre={
        // The steps read the URL's search params, which are only known in the browser.
        <Suspense fallback={null}>
          <CheckoutStepper />
        </Suspense>
      }
      end={
        <>
          <p className="hidden items-center gap-2 text-body-sm text-on-brand-muted lg:flex">
            <LockIcon className="size-4 text-success-500" />
            Secure checkout
          </p>
          <HelpLink className="hidden md:flex" />
        </>
      }
    />
  );
}
