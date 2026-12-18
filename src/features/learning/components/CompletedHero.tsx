'use client';

import { Button } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { formatDayAndMonth } from '@/lib/dates';

import { useDownloadCertificate } from '../hooks/useLearning';
import { useShareLink } from '../hooks/useShareLink';
import type { Certificate, MyCourse } from '../schemas';
import { CertificatePreview } from './CertificatePreview';

const TITLE_ID = 'learn-completed-title';

type CompletedHeroProps = { course: MyCourse | undefined; certificate: Certificate };

/** L·A8: a course just finished, and its certificate. */
export function CompletedHero({ course, certificate }: CompletedHeroProps) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  const share = useShareLink();
  const lessons = course?.progress.totalLessons;

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="grid items-center gap-8 overflow-hidden rounded-lg bg-brand-deep p-6 md:p-12 lg:grid-cols-2"
    >
      <div>
        <p className="inline-flex items-center gap-1 rounded-md bg-success-50 px-2 py-1 text-caption font-bold text-success-800 uppercase">
          <CheckIcon className="size-4" />
          Course complete · {formatDayAndMonth(certificate.completedAt)}
        </p>
        <h2 id={TITLE_ID} className="mt-4 text-h1-mobile text-on-brand md:text-tagline">
          {certificate.title}
        </h2>
        <p className="mt-4 max-w-110 text-body-lg text-on-brand-muted">
          {lessons ? `${lessons} of ${lessons} lessons watched. ` : ''}Your certificate is ready.
        </p>
        <div className="mt-6 flex flex-col gap-3 md:flex-row">
          <Button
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
            Download certificate (PDF)
          </Button>
          {certificate.verifyUrl && (
            <Button
              variant="secondary"
              disabled={share.isPending}
              onClick={() =>
                share.mutate({ title: certificate.title, url: certificate.verifyUrl ?? '' })
              }
            >
              Share
            </Button>
          )}
        </div>
      </div>
      <CertificatePreview certificate={certificate} className="lg:rotate-2" />
    </section>
  );
}
