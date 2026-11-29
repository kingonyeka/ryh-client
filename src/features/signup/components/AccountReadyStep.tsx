'use client';

import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { useToast } from '@/components/ui/ToastProvider';

import { DASHBOARD_ROUTE } from '../constants';
import { useRequiredSignupState } from '../hooks/useRequiredSignupState';
import { SignupCard } from './SignupCard';

// Same look as the primary Button; this is a link because it navigates.
const PRIMARY_LINK_CLASSES =
  'mt-5 flex h-14 w-full items-center justify-start rounded-md bg-primary-500 px-4 text-body font-bold text-white transition-colors hover:bg-primary-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 lg:justify-center';

export function AccountReadyStep() {
  const { state } = useRequiredSignupState(['firstName']);
  const toast = useToast();

  function handleGoToDashboard() {
    toast.show({
      title: `Welcome to Reclaim, ${state.firstName}`,
      description: 'Your account is ready. Start with the free assessment.',
    });
  }

  return (
    <SignupCard
      eyebrow={['Account ready']}
      title={`You’re all set, ${state.firstName}`}
      description="Your email and mobile number are verified and your password is set."
    >
      <Alert tone="success" title="Account created" className="mt-5">
        Email and mobile number verified.
      </Alert>
      <h2 className="mt-5 text-subheading font-bold text-ink-600">What&apos;s next</h2>
      <p className="mt-5 text-base text-slate-600">
        Take the free 2-minute assessment, book a consultation with Dr. Dieter or start a course.
      </p>
      <Link href={DASHBOARD_ROUTE} onClick={handleGoToDashboard} className={PRIMARY_LINK_CLASSES}>
        Go to my dashboard
      </Link>
    </SignupCard>
  );
}
