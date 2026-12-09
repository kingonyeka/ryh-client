'use client';

import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { getGuestSession, setGuestSession } from '@/features/checkout';
import { getErrorCode } from '@/lib/api-client';
import { ACCOUNT_QUERY_KEY, getCurrentAccount } from '@/lib/auth';

import { createAssessment, getAssessment } from '../api';
import { ASSESSMENT_ERROR } from '../assessment-errors';
import { assessmentQueryKey } from '../query-keys';
import { startHref } from '../questions';
import type { Assessment } from '../schemas';

const DRAFT = 'draft';

/** A guest's unfinished assessment from earlier in this tab, if it still exists. */
async function findGuestDraft(): Promise<Assessment | null> {
  const { assessmentId, assessmentToken } = getGuestSession();
  if (!assessmentId || !assessmentToken) return null;
  try {
    const assessment = await getAssessment(assessmentId);
    return assessment.status === DRAFT ? assessment : null;
  } catch (error) {
    if (getErrorCode(error) === ASSESSMENT_ERROR.notFound) return null;
    throw error;
  }
}

async function startAssessment(queryClient: QueryClient) {
  // After a reload a member's access token is restored first, so the API knows who they are
  // (and resumes their draft) instead of starting a guest assessment.
  const account = await queryClient.fetchQuery({
    queryKey: ACCOUNT_QUERY_KEY,
    queryFn: getCurrentAccount,
  });

  const guestDraft = account ? null : await findGuestDraft();
  if (guestDraft) return guestDraft;

  const { assessment, guestToken } = await createAssessment();
  // Members get no token; this also drops a token left from browsing as a guest.
  setGuestSession({ assessmentId: assessment.id, assessmentToken: guestToken });
  return assessment;
}

/** "Start assessment": creates or resumes the assessment, then opens the next question. */
export function useStartAssessment() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => startAssessment(queryClient),
    onSuccess: (assessment) => {
      queryClient.setQueryData(assessmentQueryKey(assessment.id), assessment);
      router.push(startHref(assessment.progress.nextQuestion));
    },
  });
}
