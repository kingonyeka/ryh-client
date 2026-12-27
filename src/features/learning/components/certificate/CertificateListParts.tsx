'use client';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { CalendarIcon, CertificateIcon, PlayCircleIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { certificateHref, courseHref, lessonHref } from '../../course-format';
import { useDownloadCertificate } from '../../hooks/useLearning';
import type { Certificate, MyCourses } from '../../schemas';

const ROWS = 3;
const ACTION_CLASSES = 'w-full sm:w-46';

/** The small sheet on the left of a row: an outline of the certificate, and what it's for. */
function MiniSheet({ kind, isRevoked }: { kind: string; isRevoked: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        'hidden h-25 w-35 shrink-0 flex-col rounded-md border border-orange-100 bg-background px-4 py-4 sm:flex',
        isRevoked && 'opacity-50 grayscale',
      )}
    >
      <span className="h-1 w-10 rounded-full bg-primary" />
      <span className="mt-2 h-2 w-20 rounded-full bg-heading" />
      <span className="mt-2 h-1 w-25 rounded-full bg-slate-200" />
      <span className="mt-2 h-1 w-17 rounded-full bg-slate-200" />
      <span className="mt-auto self-start rounded-sm bg-orange-50 px-1 text-eyebrow font-bold text-accent">
        {kind === 'program' ? 'Program' : 'Course'}
      </span>
    </span>
  );
}

function DownloadButton({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  return (
    <Button
      variant="secondary"
      size="md"
      className={ACTION_CLASSES}
      aria-label={`Download PDF: ${certificate.title}`}
      isLoading={download.isPending}
      loadingLabel="Downloading the certificate…"
      onClick={() =>
        download.mutate(undefined, {
          onError: () =>
            toast.show({
              title: "The certificate didn't download",
              description: 'Please check your connection and try again.',
            }),
        })
      }
    >
      Download PDF
    </Button>
  );
}

/** CT·01: one certificate, with Download PDF and View. */
export function CertificateListRow({ certificate }: { certificate: Certificate }) {
  const isRevoked = certificate.valid === false;
  return (
    <li className="flex flex-col gap-5 rounded-lg border border-border bg-background p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-6">
        <MiniSheet kind={certificate.kind} isRevoked={isRevoked} />
        <div className="min-w-0">
          <h2 className="text-h3 text-heading">{certificate.title}</h2>
          <p className="mt-1 text-body text-muted">{certificate.achievements}</p>
          <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-caption text-muted">
            <span className="rounded-sm bg-navy-50 px-2 py-1 font-bold text-heading">
              {certificate.number}
            </span>
            <span className="inline-flex items-center gap-2">
              <CalendarIcon aria-hidden="true" className="size-4" />
              Completed {formatDate(certificate.completedAt)}
            </span>
            {isRevoked && (
              <span className="rounded-sm bg-error-50 px-2 py-1 font-bold text-error-700">
                No longer valid
              </span>
            )}
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row md:gap-6">
        {!isRevoked && <DownloadButton certificate={certificate} />}
        <ButtonLink
          href={certificateHref(certificate.id)}
          size="md"
          className={ACTION_CLASSES}
          aria-label={`View: ${certificate.title}`}
        >
          View
        </ButtonLink>
      </div>
    </li>
  );
}

type EmptyProps = { closest: MyCourses['inProgress'][number] | undefined };

/** CT·02: nothing earned yet, and the course closest to a certificate. */
export function CertificatesEmpty({ closest }: EmptyProps) {
  const progress = closest?.progress;
  const left = progress ? progress.totalLessons - progress.completedLessons : 0;
  const next = progress?.nextLessonId;
  return (
    <>
      <section className="mt-8 flex flex-col items-center rounded-lg border border-dashed border-navy-300 px-6 py-16 text-center">
        <span
          aria-hidden="true"
          className="flex size-17 items-center justify-center rounded-full bg-orange-50 text-accent"
        >
          <CertificateIcon className="size-7" />
        </span>
        <h2 className="mt-6 text-h3 text-heading">
          Finish a course to earn your first certificate
        </h2>
        <p className="mt-4 max-w-125 text-body-lg text-muted">
          When you finish every lesson in a course, your certificate appears here. You can download
          it as a PDF or share a link to it.
        </p>
        <ButtonLink href="/learn" size="md" className="mt-6 w-46">
          Go to Learn
        </ButtonLink>
      </section>
      {closest && progress && (
        <section
          aria-label="Closest to a certificate"
          className="mt-8 flex flex-col gap-4 rounded-lg border border-border bg-background px-6 py-4 sm:flex-row sm:items-center"
        >
          <PlayCircleIcon aria-hidden="true" className="size-5 shrink-0 text-accent" />
          <div className="min-w-0 flex-1">
            <p className="text-body font-bold text-heading">
              Closest to a certificate: {closest.title}
            </p>
            <p className="text-caption text-muted">
              {progress.completedLessons} of {progress.totalLessons} lessons done · {left} to go
            </p>
          </div>
          <ButtonLink
            href={next ? lessonHref(closest.slug, next) : courseHref(closest.slug)}
            variant="secondary"
            size="md"
            className="sm:w-46"
          >
            Continue
          </ButtonLink>
        </section>
      )}
    </>
  );
}

/** CT·01's rows while they load. */
export function CertificatesSkeleton() {
  return (
    <SkeletonGroup label="Loading your certificates" className="mt-8 flex flex-col gap-4">
      <div className="flex gap-3">
        <Skeleton tone="page" className="h-11 w-18" />
        <Skeleton tone="page" className="h-11 w-26" />
      </div>
      {Array.from({ length: ROWS }, (_, index) => (
        <div
          key={index}
          className="flex items-center gap-6 rounded-lg border border-border bg-background p-5"
        >
          <Skeleton className="hidden h-25 w-35 shrink-0 sm:block" />
          <div className="flex-1">
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="mt-2 h-5 w-40 rounded-sm" />
            <Skeleton className="mt-2 h-6 w-60 max-w-full rounded-sm" />
          </div>
          <Skeleton className="hidden h-12 w-46 md:block" />
          <Skeleton className="hidden h-12 w-46 md:block" />
        </div>
      ))}
    </SkeletonGroup>
  );
}
