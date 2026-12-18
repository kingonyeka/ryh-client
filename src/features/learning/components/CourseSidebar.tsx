'use client';

import { Button } from '@/components/ui/Button';
import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { CheckIcon, LockIcon } from '@/components/ui/icons';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useToast } from '@/components/ui/ToastProvider';

import { formatMinutes } from '../course-format';
import { useDownloadCertificate } from '../hooks/useLearning';
import type { Certificate, CourseDetail } from '../schemas';

const PERCENT = 100;

/** "This course includes", from what the course has. */
function includesOf({ includes }: CourseDetail) {
  return [
    `${includes.lessons} video and reading lessons`,
    includes.hasTranscripts && 'Captions and full transcripts',
    'Private, timestamped notes',
    includes.workbook && 'Downloadable workbook',
    'Progress tracking',
    includes.certificate && 'Certificate of completion',
  ].filter((item): item is string => Boolean(item));
}

function Includes({ course }: { course: CourseDetail }) {
  return (
    <div className="mt-6 border-t border-border pt-6">
      <p className="text-body font-bold text-heading">This course includes</p>
      <ul className="mt-3 flex flex-col gap-3">
        {includesOf(course).map((item) => (
          <li key={item} className="flex items-center gap-3 text-body text-foreground">
            <CheckIcon className="size-4 text-success-800" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}

function CertificateButton({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  return (
    <Button
      variant="secondary"
      isFullWidth
      isLoading={download.isPending}
      loadingLabel="Downloading your certificate…"
      className="mt-3"
      onClick={() =>
        download.mutate(undefined, {
          onError: () =>
            toast.show({
              title: "Your certificate didn't download",
              description: 'Please check your connection and try again.',
            }),
        })
      }
    >
      Download certificate
    </Button>
  );
}

type CourseSidebarProps = {
  course: CourseDetail;
  price: string | undefined;
  isPlayingPreview: boolean;
  /** The next free preview after the one playing; plays it. */
  onNextPreview: (() => void) | undefined;
  /** Plays the lesson to carry on with. */
  onContinue: (() => void) | undefined;
  /** "Counts toward the 12-Week Program" when the course's product says so. */
  creditNote: string | undefined;
};

/** L·A2's side card: the price and how to unlock it, or how far they are once it's theirs. */
export function CourseSidebar({
  course,
  price,
  isPlayingPreview,
  onNextPreview,
  onContinue,
  creditNote,
}: CourseSidebarProps) {
  const { access, progress, certificate } = course;

  if (access.hasAccess) {
    const badge =
      access.source === 'program' ? 'Included with your coaching' : 'You have this course';
    return (
      <aside className="rounded-lg border border-border bg-background p-6 md:p-7">
        <p className="inline-block rounded-full bg-success-50 px-3 py-1 text-caption font-semibold text-success-800">
          {badge}
        </p>
        {progress && (
          <>
            <p className="mt-5 text-h2 text-heading">{progress.percent}% complete</p>
            <ProgressBar
              value={progress.percent}
              max={PERCENT}
              label="Course progress"
              valueText={`${progress.completedLessons} of ${progress.totalLessons} lessons`}
              className="mt-3"
            />
            <p className="mt-3 text-caption text-muted">
              {progress.completedLessons} of {progress.totalLessons} lessons
              {progress.minutesLeft ? ` · ${formatMinutes(progress.minutesLeft)} left` : ''}
            </p>
          </>
        )}
        {onContinue && (
          <Button isFullWidth className="mt-5" onClick={onContinue}>
            {progress?.completedLessons ? 'Continue lesson' : 'Start the course'}
          </Button>
        )}
        {certificate && <CertificateButton certificate={certificate} />}
        <Includes course={course} />
      </aside>
    );
  }

  return (
    <aside className="rounded-lg border border-border bg-background p-6 md:p-7">
      {isPlayingPreview && (
        <p className="inline-block rounded-full bg-orange-100 px-3 py-1 text-caption font-semibold text-accent">
          You&apos;re watching a free preview
        </p>
      )}
      {price && (
        <p className="mt-5 flex items-baseline gap-2">
          <span className="text-display text-heading">{price}</span>
          <span className="text-body text-muted">one-time</span>
        </p>
      )}
      <p className="mt-4 text-body text-muted">Lifetime access. Learn at your own pace.</p>
      {/* Paying for a course is the next slice (references/learn/plan.md). */}
      <ComingSoonButton className="mt-5 w-full">
        {price ? `Unlock full course · ${price}` : 'Unlock full course'}
      </ComingSoonButton>
      {onNextPreview && (
        <Button variant="secondary" isFullWidth className="mt-4" onClick={onNextPreview}>
          Watch next free preview
        </Button>
      )}
      <Includes course={course} />
      {creditNote && (
        <p className="mt-6 rounded-lg bg-success-50 px-4 py-3 text-caption font-semibold text-success-800">
          {creditNote}
        </p>
      )}
      <p className="mt-4 flex items-center gap-2 text-caption text-muted">
        <LockIcon className="size-4" />
        Secure payment
      </p>
    </aside>
  );
}
