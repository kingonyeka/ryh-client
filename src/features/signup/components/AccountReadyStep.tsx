'use client';

import { Alert } from '@/components/ui/Alert';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { useToast } from '@/components/ui/ToastProvider';
import { AuthCard } from '@/components/ui/AuthCard';

import { DASHBOARD_ROUTE } from '../constants';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';

export function AccountReadyStep() {
  const { state } = useRequiredSignupState(['firstName']);
  const toast = useToast();
  // The phone is optional, so only mention it when the member gave one.
  const verified = state.phone ? 'Email and mobile number' : 'Email';

  function handleContinue() {
    // Home greets them with the product tour instead.
    if (!state.next) return;
    toast.show({
      title: `Welcome to Reclaim, ${state.firstName}`,
      description: 'Your account is ready.',
    });
  }

  return (
    <AuthCard
      eyebrow={['Account ready']}
      title={`You’re all set, ${state.firstName}`}
      description={`${verified} verified and your password is set.`}
    >
      <Alert tone="success" title="Account created" className="mt-5">
        {verified} verified.
      </Alert>
      <h2 className="mt-5 text-subheading font-bold text-heading">What&apos;s next</h2>
      <p className="mt-5 text-base text-muted">
        Take the free assessment (about 2 minutes), book a consultation with Dr. Dieter or start a
        course.
      </p>
      {/* Sent here from a page that needs an account (`?next=`): carry on there. */}
      <ButtonLink
        href={state.next ?? DASHBOARD_ROUTE}
        onClick={handleContinue}
        isFullWidth
        className="mt-5"
      >
        {state.next ? 'Continue' : 'Go to my dashboard'}
      </ButtonLink>
    </AuthCard>
  );
}
