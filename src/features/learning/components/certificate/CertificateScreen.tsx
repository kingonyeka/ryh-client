'use client';

import { Alert } from '@/components/ui/Alert';
import { BackLink } from '@/components/ui/BackLink';
import { Button } from '@/components/ui/Button';
import { CheckIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { CHECKOUT_CURRENCY, useProducts } from '@/features/checkout';
import { useAccount } from '@/hooks/useAccount';
import { useBackTarget } from '@/hooks/usePageHistory';
import { getErrorCode } from '@/lib/api-client';
import { formatDate } from '@/lib/dates';

import { coursePrice } from '../../course-price';
import {
  useCertificate,
  useCertificates,
  useCourses,
  useDownloadCertificate,
  useMyCourses,
} from '../../hooks/useLearning';
import { useShareLink } from '../../hooks/useShareLink';
import { CERTIFICATES_HREF } from '../../learn-links';
import type { Certificate, CourseCard, MyCourses } from '../../schemas';
import { AboutCertificateCard, CertificateBanner, WhatsNextCard } from './CertificateCards';
import { CertificateDetails } from './CertificateDetails';
import { CertificatesRow } from './CertificatesRow';
import { CertificateViewer } from './CertificateViewer';
import { ShareCard } from './ShareCard';

const NOT_FOUND = 'certificate_not_found';

function DownloadButton({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  return (
    <Button
      size="md"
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

/** "Share": the phone's share sheet, or the link copied. */
function ShareButton({ certificate }: { certificate: Certificate }) {
  const share = useShareLink();
  return (
    <Button
      variant="secondary"
      size="md"
      disabled={share.isPending}
      onClick={() => share.mutate({ title: certificate.title, url: certificate.verifyUrl ?? '' })}
    >
      Share
    </Button>
  );
}

function CertificateSkeleton() {
  return (
    <SkeletonGroup label="Loading the certificate" className="mt-6">
      <Skeleton tone="page" className="h-10 w-72 max-w-full" />
      <Skeleton tone="page" className="mt-3 h-5 w-96 max-w-full rounded-sm" />
      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]">
        <Skeleton tone="page" className="aspect-4/3 w-full" />
        <div className="flex flex-col gap-6">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-40 w-full" />
        </div>
      </div>
    </SkeletonGroup>
  );
}

/** CT·03 "What's next": the first course in the catalogue they don't have yet. */
function nextCourse(catalogue: readonly CourseCard[] | undefined, mine: MyCourses | undefined) {
  const owned = new Set(
    [...(mine?.inProgress ?? []), ...(mine?.completed ?? []), ...(mine?.notStarted ?? [])].map(
      (course) => course.id,
    ),
  );
  return catalogue?.find((course) => !course.hasAccess && !owned.has(course.id));
}

/**
 * CT·03–05 `/certificates/:id`: the member's own certificate with its tools, or the "Certificate
 * check" anyone with the link sees (the emails, LinkedIn and "Copy link" all point here).
 */
export function CertificateScreen({ id }: { id: string }) {
  const account = useAccount();
  const isSignedIn = Boolean(account.data);
  const certificate = useCertificate(id);
  const mine = useCertificates(isSignedIn);
  const courses = useMyCourses(isSignedIn);
  const catalogue = useCourses(isSignedIn);
  const products = useProducts();
  const data = certificate.data;
  const isTheirs = Boolean(mine.data?.some((item) => item.id === id));
  const back = useBackTarget(
    isTheirs
      ? { href: CERTIFICATES_HREF, label: 'Your certificates' }
      : { href: '/learn', label: 'Learn' },
  );
  // Whose it is decides the page: wait for their list before drawing it.
  const isDeciding = account.isPending || (isSignedIn && mine.isPending);

  function content() {
    if (getErrorCode(certificate.error) === NOT_FOUND) {
      return (
        <Alert tone="warning" title="We couldn't find this certificate" className="mt-6 max-w-140">
          Check the link you were sent.
        </Alert>
      );
    }
    if (certificate.isLoadingError) {
      return (
        <Alert tone="error" title="We couldn't load this certificate" className="mt-6 max-w-140">
          Please check your connection and try again.
          <Button
            variant="secondary"
            size="md"
            className="mt-3 flex"
            onClick={() => void certificate.refetch()}
          >
            Try again
          </Button>
        </Alert>
      );
    }
    if (!data || isDeciding) return <CertificateSkeleton />;

    const isValid = data.valid !== false;
    const next = isTheirs ? nextCourse(catalogue.data, courses.data) : undefined;

    return (
      <>
        {(!isTheirs || !isValid) && (
          // Straight under the header when there's no back link (CT·04).
          <div className={isSignedIn ? 'mt-6 print:hidden' : 'print:hidden'}>
            <CertificateBanner certificate={data} />
          </div>
        )}
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between print:hidden">
          <div>
            {isTheirs && (
              <p className="mb-4 inline-flex items-center gap-1 rounded-md bg-success-50 px-2 py-1 text-caption text-success-800">
                <CheckIcon className="size-4" />
                {data.kind === 'program' ? 'Program' : 'Course'} complete ·{' '}
                {formatDate(data.completedAt)}
              </p>
            )}
            <h1 className="text-h1-mobile text-heading md:text-h1">
              {isTheirs ? 'Your certificate' : 'Certificate check'}
            </h1>
            <p className="mt-2 text-body-lg text-muted">
              {data.title} · awarded to {data.fullName}
            </p>
          </div>
          {isValid && (
            <div className="flex gap-3">
              {isTheirs && data.verifyUrl && <ShareButton certificate={data} />}
              <DownloadButton certificate={data} />
            </div>
          )}
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start">
          <CertificateViewer certificate={data} />
          <div className="flex flex-col gap-6 print:hidden">
            <CertificateDetails certificate={data} isOwner={isTheirs} />
            {isTheirs && isValid ? (
              <ShareCard certificate={data} />
            ) : (
              <AboutCertificateCard certificate={data} />
            )}
            {next && (
              <WhatsNextCard
                course={next}
                price={coursePrice(products.data, next, CHECKOUT_CURRENCY)}
              />
            )}
          </div>
        </div>
        {isTheirs && mine.data && <CertificatesRow viewingId={id} earned={mine.data} />}
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-page lg:pt-10 print:p-0">
      {isSignedIn && <BackLink {...back} className="print:hidden" />}
      {content()}
    </main>
  );
}
