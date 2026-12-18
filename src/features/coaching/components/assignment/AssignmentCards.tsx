import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ContentImage } from '@/components/ui/ContentImage';
import { ClockIcon, DocumentIcon, StarIcon } from '@/components/ui/icons';
import type { AssignmentDetail } from '@/features/enrollment';
import { newMessageHref } from '@/features/messages';
import { formatDay, formatTime } from '@/lib/dates';

import { fileSize } from '../../format';
import { Card } from '../shared/parts';

type Submission = NonNullable<AssignmentDetail['submission']>;

/** "Sat 30 Jan · 6:40 PM" */
const when = (iso: string) => `${formatDay(iso)} · ${formatTime(iso)}`;

/** "Instructions" and the template to download (MT·08). */
export function Instructions({ detail }: { detail: AssignmentDetail }) {
  const { template } = detail;
  return (
    <Card labelledBy="instructions-title">
      <h2 id="instructions-title" className="text-h3 text-heading">
        Instructions
      </h2>
      <p className="mt-3 text-body whitespace-pre-line text-foreground">{detail.instructions}</p>
      {template && (
        <div className="mt-4 flex items-center gap-3 rounded-lg bg-surface px-4 py-3">
          <DocumentIcon className="size-5 text-muted" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-body font-semibold text-heading">{template.name}</p>
            <p className="text-caption text-muted">{fileSize(template.bytes)}</p>
          </div>
          <a
            href={template.url}
            download={template.name}
            className="press px-4 text-body font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            Download
            <span className="sr-only"> {template.name}</span>
          </a>
        </div>
      )}
    </Card>
  );
}

/** "Feedback from Dr. Dieter" and the focus for next week (MT·09). */
export function FeedbackCard({ submission, week }: { submission: Submission; week: number }) {
  const reviewer = submission.reviewerName ?? 'Dr. Dieter';
  return (
    <section
      aria-labelledby="feedback-title"
      className="rounded-lg border border-border bg-orange-50 p-5 md:p-6"
    >
      <div className="flex items-center gap-3">
        <span className="relative size-11 shrink-0 overflow-hidden rounded-full bg-orange-600">
          <ContentImage
            src={doctorPhoto}
            alt=""
            fill
            sizes="44px"
            className="object-cover object-top"
          />
        </span>
        <div>
          <h2 id="feedback-title" className="text-title text-heading">
            Feedback from {reviewer}
          </h2>
          {submission.reviewedAt && (
            <p className="text-caption text-muted">{when(submission.reviewedAt)}</p>
          )}
        </div>
      </div>
      <p className="mt-4 text-body whitespace-pre-line text-foreground">{submission.feedback}</p>
      {submission.focusNext && (
        <p className="mt-4 flex items-center gap-3 rounded-md bg-background px-4 py-3 text-body font-semibold text-heading">
          <StarIcon className="size-5 text-accent" />
          Your focus for Week {week + 1}: {submission.focusNext}
        </p>
      )}
      <ButtonLink href={newMessageHref('coaching')} variant="secondary" size="md" className="mt-5">
        Reply to {reviewer}
      </ButtonLink>
    </section>
  );
}

/** Submitted, waiting for the review (not designed). */
export function WaitingCard({ hours, coach }: { hours: number; coach: string }) {
  return (
    <section
      aria-labelledby="waiting-title"
      className="flex gap-4 rounded-lg border border-border bg-info-subtle p-5 md:p-6"
    >
      <ClockIcon className="size-6 text-info-strong" />
      <div>
        <h2 id="waiting-title" className="text-title text-heading">
          Waiting for {coach}&apos;s feedback
        </h2>
        <p className="mt-2 text-body text-muted">
          {coach} reviews every submission within {hours} hours. We&apos;ll email you when it&apos;s
          ready.
        </p>
      </div>
    </section>
  );
}

type SubmissionCardProps = { detail: AssignmentDetail; submission: Submission };

/** "Your submission": the answers and files as sent (MT·09). */
export function SubmissionCard({ detail, submission }: SubmissionCardProps) {
  return (
    <Card labelledBy="submission-title">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-border pb-4">
        <h2 id="submission-title" className="text-h3 text-heading">
          Your submission
        </h2>
        {submission.submittedAt && (
          <p className="text-caption text-muted">Submitted {when(submission.submittedAt)}</p>
        )}
      </div>
      <dl className="divide-y divide-border">
        {detail.questions.map((question) => (
          <div key={question.key} className="py-4">
            <dt className="text-caption font-semibold text-muted">{question.prompt}</dt>
            <dd className="mt-2 text-body whitespace-pre-line text-heading">
              {submission.answers[question.key]}
            </dd>
          </div>
        ))}
      </dl>
      <ul className="flex flex-col gap-3">
        {submission.files.map((file) => (
          <li key={file.id} className="flex items-center gap-3 rounded-lg bg-surface px-4 py-3">
            <DocumentIcon className="size-5 text-muted" />
            <p className="min-w-0 flex-1 truncate text-body font-semibold text-heading">
              {file.name} · {fileSize(file.bytes)}
            </p>
            <a
              href={file.url}
              target="_blank"
              rel="noopener noreferrer"
              className="press px-4 text-body font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              View
              <span className="sr-only"> {file.name} (opens in a new tab)</span>
            </a>
          </li>
        ))}
      </ul>
    </Card>
  );
}
