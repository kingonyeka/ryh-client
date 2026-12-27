'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useId, useState, type FormEvent } from 'react';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { DialogHeading } from '@/components/ui/DialogHeading';
import { TextareaField } from '@/components/ui/TextareaField';
import { useToast } from '@/components/ui/ToastProvider';
import { StarPicker } from '@/components/ui/StarPicker';
import { getErrorCode } from '@/lib/api-client';

import { rateCourse } from '../../api';
import { MY_COURSES_QUERY_KEY } from '../../hooks/useLearning';

// PUT /courses/:slug/review takes 10–2000 characters.
const MIN_LENGTH = 10;
const MAX_LENGTH = 2000;

const ERRORS: Record<string, string> = {
  review_too_early: 'You can rate this course once you finish module 2.',
  course_locked: 'Only members who have this course can rate it.',
};

type RateCourseDialogProps = {
  course: { slug: string; title: string };
  isOpen: boolean;
  onClose: () => void;
};

/** "Rate the course" (not designed): stars and a few words, which the team approves. */
export function RateCourseDialog({ course, isOpen, onClose }: RateCourseDialogProps) {
  const titleId = useId();
  const starsId = useId();
  const toast = useToast();
  const queryClient = useQueryClient();
  const [rating, setRating] = useState(0);
  const [body, setBody] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const review = useMutation({
    mutationFn: () => rateCourse(course.slug, { rating, body: body.trim() }),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: MY_COURSES_QUERY_KEY });
      toast.show({ title: 'Thanks, your review is with the team' });
      onClose();
    },
  });
  const isTooShort = body.trim().length < MIN_LENGTH;

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setIsChecked(true);
    if (rating === 0 || isTooShort) return;
    review.mutate();
  }

  const code = getErrorCode(review.error);

  return (
    <Dialog isOpen={isOpen} onClose={onClose} labelledBy={titleId} className="p-6 md:p-8">
      <DialogHeading id={titleId} title={`Rate ${course.title}`} onClose={onClose} />
      <form noValidate onSubmit={handleSubmit} className="mt-6 flex flex-col gap-6">
        <div>
          <p id={starsId} className="text-body font-bold text-heading">
            How would you rate it?
          </p>
          <div className="mt-3">
            <StarPicker rating={rating} onChange={setRating} labelledBy={starsId} />
          </div>
          {isChecked && rating === 0 && (
            <p className="mt-2 text-caption text-error-700">Pick from 1 to 5 stars.</p>
          )}
        </div>
        <TextareaField
          label="What did you think?"
          hint="Others see it once the team approves it."
          value={body}
          maxLength={MAX_LENGTH}
          rows={4}
          onChange={(event) => setBody(event.target.value)}
          error={isChecked && isTooShort ? `Write at least ${MIN_LENGTH} characters.` : undefined}
        />
        {review.isError && (
          <Alert tone="error" title="Your review wasn't sent">
            {(code && ERRORS[code]) ?? 'Please check your connection and try again.'}
          </Alert>
        )}
        <Button
          type="submit"
          isFullWidth
          isLoading={review.isPending}
          loadingLabel="Sending your review…"
        >
          Send review
        </Button>
      </form>
    </Dialog>
  );
}
