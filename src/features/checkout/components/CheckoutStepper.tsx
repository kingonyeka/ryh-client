'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { Stepper } from '@/components/ui/Stepper';

import { getCheckoutSteps } from '../checkout-steps';
import { ORIGIN_PARAM } from '../constants';

const STEPPER_LABEL = 'Checkout steps';

/**
 * The checkout steps for the current page: the full stepper on desktop, a one-line "Step 2 of
 * 4 · Time" on tablets (not designed), nothing on mobile (as drawn).
 */
export function CheckoutStepper() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const checkoutSteps = getCheckoutSteps(pathname, searchParams.get(ORIGIN_PARAM));
  if (!checkoutSteps) return null;

  const { steps, currentIndex } = checkoutSteps;
  const currentStep = steps[currentIndex];

  return (
    <>
      <Stepper
        steps={steps}
        currentIndex={currentIndex}
        label={STEPPER_LABEL}
        className="hidden lg:flex"
      />
      {currentStep && (
        <p className="hidden text-body font-semibold text-on-brand md:block lg:hidden">
          Step {currentIndex + 1} of {steps.length}
          <span className="text-on-brand-muted"> · {currentStep}</span>
        </p>
      )}
    </>
  );
}
