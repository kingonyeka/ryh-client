'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useRef, useState } from 'react';

import { MessageIcon, StarIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import {
  BOOKING_NOT_FOUND,
  consultationHref,
  GoTo,
  NotFoundAlert,
  RetryAlert,
  REVIEW_STARS_PARAM,
  reviewHref,
  useMemberBooking,
} from '@/features/consultations';
import { reportHref, useReports } from '@/features/reports';
import { VisitFrame } from '@/features/visit';
import { useRequireAccount } from '@/hooks/useRequireAccount';
import { getErrorCode } from '@/lib/api-client';

import { draftFrom, isPoor, publicName, reviewBody, type ReviewDraft } from '../draft';
import {
  useBookingReview,
  useDeleteReview,
  useReviewOptions,
  useSaveReview,
} from '../hooks/useReview';
import { FollowUpStep } from './FollowUpStep';
import { RateStep } from './RateStep';
import { ReviewSkeleton } from './ReviewParts';
import { ShareStep } from './ShareStep';
import { ThanksStep } from './ThanksStep';

const REVIEW_NOT_OPEN = 'review_not_open';

type Step = 'rate' | 'share' | 'thanks' | 'follow-up';

function FrameTitle({ step }: { step: Step }) {
  const isFollowUp = step === 'follow-up';
  const Icon = isFollowUp ? MessageIcon : StarIcon;
  return (
    <span className="flex items-center gap-2">
      <Icon className="size-4" />
      {isFollowUp ? 'Feedback sent' : 'Rate your consultation'}
    </span>
  );
}

/** RV·01–05 `/consultations/:id/review`: rate a visit that has taken place, or change the rating. */
export function RateVisitScreen({ bookingId }: { bookingId: string }) {
  const searchParams = useSearchParams();
  const account = useRequireAccount(reviewHref(bookingId));
  const isMember = Boolean(account.data);
  const booking = useMemberBooking(bookingId, isMember);
  const review = useBookingReview(bookingId, isMember);
  const options = useReviewOptions(isMember);
  const reports = useReports(isMember);
  const save = useSaveReview(bookingId);
  const remove = useDeleteReview(bookingId);
  const [step, setStep] = useState<Step>('rate');
  const [draft, setDraft] = useState<ReviewDraft | null>(null);
  const commentRef = useRef<HTMLTextAreaElement>(null);
  const router = useRouter();
  const toast = useToast();

  // The draft starts from the saved review (or ?stars=) once it's loaded.
  if (draft === null && review.data && options.data) {
    setDraft(draftFrom(review.data.review, searchParams.get(REVIEW_STARS_PARAM), options.data));
  }

  function goTo(next: Step) {
    setStep(next);
    window.scrollTo({ top: 0 });
  }

  function renderBody() {
    const failed = [account, booking, review, options].find((query) => query.isLoadingError);
    if (getErrorCode(booking.error) === BOOKING_NOT_FOUND) return <NotFoundAlert />;
    if (failed) {
      return (
        <>
          <h1 className="sr-only">Rate your consultation</h1>
          <RetryAlert
            title="We couldn't load your rating"
            isRetrying={failed.isFetching}
            onRetry={() => void failed.refetch()}
          />
        </>
      );
    }
    // Before the visit has taken place there's nothing to rate yet: back to the visit.
    if (review.data?.canReview === false || getErrorCode(save.error) === REVIEW_NOT_OPEN) {
      return <GoTo href={consultationHref(bookingId)} />;
    }
    if (!account.data || !booking.data || !options.data || !draft) {
      return (
        <>
          <h1 className="sr-only">Rate your consultation</h1>
          <ReviewSkeleton />
        </>
      );
    }

    const reviewOptions = options.data;
    const visit = booking.data;
    const member = account.data;
    const name = publicName(member.fullName);
    const report = reports.data?.find((item) => item.bookingId === bookingId);
    // What's saved drops tags that don't fit the rating, so the summaries show it the same way.
    const saveThen = (next: Step) => {
      const body = reviewBody(draft, reviewOptions);
      save.mutate(body, {
        onSuccess: () => {
          setDraft({ ...draft, tags: body.tags });
          goTo(next);
        },
      });
    };

    switch (step) {
      case 'share':
        return (
          <ShareStep
            booking={visit}
            draft={draft}
            name={name}
            onChange={setDraft}
            onBack={() => goTo('rate')}
            onEditWords={() => {
              goTo('rate');
              requestAnimationFrame(() => commentRef.current?.focus());
            }}
            onSubmit={() => saveThen('thanks')}
            isSaving={save.isPending}
            hasSaveError={save.isError}
          />
        );
      case 'thanks':
        return (
          <ThanksStep
            draft={draft}
            firstName={member.firstName}
            name={name}
            clinician={visit.clinician.name}
            reportHref={report && reportHref(report.id)}
          />
        );
      case 'follow-up':
        return <FollowUpStep draft={draft} phone={member.phone} clinician={visit.clinician.name} />;
      default:
        return (
          <RateStep
            booking={visit}
            options={reviewOptions}
            draft={draft}
            onChange={setDraft}
            onContinue={() => saveThen(isPoor(draft.rating, reviewOptions) ? 'follow-up' : 'share')}
            isSaving={save.isPending}
            hasSaveError={save.isError}
            onRemove={
              review.data?.review
                ? () =>
                    remove.mutate(undefined, {
                      onSuccess: () => {
                        toast.show({ title: 'Your review was removed' });
                        router.push(consultationHref(bookingId));
                      },
                    })
                : undefined
            }
            isRemoving={remove.isPending}
            commentRef={commentRef}
          />
        );
    }
  }

  return (
    <VisitFrame title={<FrameTitle step={step} />} className="max-w-284">
      <div key={step} className="motion-safe:animate-page-in">
        {renderBody()}
      </div>
    </VisitFrame>
  );
}
