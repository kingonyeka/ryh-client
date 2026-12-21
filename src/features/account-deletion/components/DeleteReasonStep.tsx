import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { SelectField } from '@/components/ui/SelectField';

import { DAYS_TO_CHANGE_MIND, REASON_OPTIONS, type DeletionReason } from '../constants';
import { describeDeletionError } from '../deletion-errors';
import { DialogHeading } from '@/components/ui/DialogHeading';

type DeleteReasonStepProps = {
  reason: DeletionReason | undefined;
  onReasonChange: (reason: DeletionReason | undefined) => void;
  titleId: string;
  onClose: () => void;
  onContinue: () => void;
  isSending: boolean;
  error: unknown;
};

/** DA·02: what goes, and why they're leaving (they don't have to say). */
export function DeleteReasonStep({
  reason,
  onReasonChange,
  titleId,
  onClose,
  onContinue,
  isSending,
  error,
}: DeleteReasonStepProps) {
  const problem = error ? describeDeletionError(error, "We couldn't send your code") : undefined;

  return (
    <div className="p-6 md:p-8">
      <DialogHeading id={titleId} title="Delete your account?" onClose={onClose} />
      <p className="mt-6 text-body text-muted">
        In {DAYS_TO_CHANGE_MIND} days we&apos;ll delete your{' '}
        <strong>consultations, reports, messages, courses and receipts</strong>.
      </p>
      <SelectField
        label="Why are you leaving? (optional)"
        placeholder="Select an option"
        options={REASON_OPTIONS}
        value={reason ?? ''}
        onChange={({ target }) =>
          onReasonChange(REASON_OPTIONS.find(({ value }) => value === target.value)?.value)
        }
        className="mt-5"
      />
      {problem && (
        <Alert tone="error" title={problem.title} className="mt-5">
          {problem.body}
        </Alert>
      )}
      <div className="mt-8 flex flex-col-reverse gap-3 md:mt-16 md:flex-row md:justify-end">
        <Button variant="secondary" onClick={onClose} disabled={isSending} className="md:w-46">
          Cancel
        </Button>
        <Button
          onClick={onContinue}
          isLoading={isSending}
          loadingLabel="Sending your code…"
          className="md:min-w-46"
        >
          Delete my account
        </Button>
      </div>
    </div>
  );
}
