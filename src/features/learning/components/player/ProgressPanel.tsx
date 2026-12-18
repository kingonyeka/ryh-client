'use client';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckIcon, LockIcon } from '@/components/ui/icons';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { useToast } from '@/components/ui/ToastProvider';

import { certificateHref, formatMinutes } from '../../course-format';
import { useDownloadCertificate } from '../../hooks/useLearning';
import type { Certificate, CourseDetail } from '../../schemas';

const PERCENT = 100;

function CertificateReady({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  return (
    <div className="rounded-lg bg-success-50 p-4">
      <p className="flex items-center gap-2 text-label font-bold text-success-800">
        <CheckIcon className="size-4" />
        Course complete: your certificate is ready
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <ButtonLink href={certificateHref(certificate.id)} size="sm">
          View certificate
        </ButtonLink>
        <Button
          variant="secondary"
          size="sm"
          isLoading={download.isPending}
          loadingLabel="Downloading your certificate…"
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
          Download PDF
        </Button>
      </div>
    </div>
  );
}

type ProgressPanelProps = {
  progress: NonNullable<CourseDetail['progress']>;
  certificate: Certificate | null | undefined;
};

/** L·A5's side card: how far through the course, and the certificate at the end. */
export function ProgressPanel({ progress, certificate }: ProgressPanelProps) {
  const left = progress.minutesLeft ? `${formatMinutes(progress.minutesLeft)} left` : undefined;
  const streak = progress.streakDays ? `${progress.streakDays}-day streak` : undefined;

  return (
    <div className="flex flex-col gap-3">
      <section
        aria-label="Course progress"
        className="flex items-center gap-4 rounded-lg bg-brand-deep p-4"
      >
        <ScoreRing
          value={progress.percent}
          max={PERCENT}
          thickness={9}
          className="size-18"
          trackClassName="text-on-brand/20"
        >
          <span className="text-label font-bold text-on-brand">{progress.percent}%</span>
        </ScoreRing>
        <div>
          <p className="text-caption text-on-brand-muted">Completion rate</p>
          <p className="text-title text-on-brand">
            {progress.completedLessons} of {progress.totalLessons} lessons watched
          </p>
          {(left ?? streak) && (
            <p className="text-caption text-on-brand-muted">
              {[left, streak].filter(Boolean).join(' · ')}
            </p>
          )}
        </div>
      </section>
      {certificate ? (
        <CertificateReady certificate={certificate} />
      ) : (
        <p className="flex items-center gap-2 rounded-lg bg-slate-100 px-4 py-3 text-caption font-semibold text-heading">
          <LockIcon className="size-4" />
          Certificate unlocks at 100%
        </p>
      )}
    </div>
  );
}
