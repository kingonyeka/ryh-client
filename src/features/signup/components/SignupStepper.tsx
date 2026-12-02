'use client';

import { useSelectedLayoutSegment } from 'next/navigation';

import { NumberedList } from '@/components/ui/NumberedList';

import { SIGNUP_STEPS, STEP_INDEX_BY_SEGMENT } from '../constants';

type SignupStepperProps = {
  /** id of the visible text that names the list. */
  labelledBy: string;
};

/** The sign-up steps, with the current one (from the URL segment) highlighted. */
export function SignupStepper({ labelledBy }: SignupStepperProps) {
  const segment = useSelectedLayoutSegment();
  const activeIndex = segment ? (STEP_INDEX_BY_SEGMENT[segment] ?? 0) : 0;

  return <NumberedList items={SIGNUP_STEPS} activeIndex={activeIndex} labelledBy={labelledBy} />;
}
