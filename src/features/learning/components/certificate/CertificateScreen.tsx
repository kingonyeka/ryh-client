'use client';

import Link from 'next/link';

import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { ArrowLeftIcon, CheckIcon } from '@/components/ui/icons';
import { Skeleton, SkeletonGroup } from '@/components/ui/Skeleton';
import { useToast } from '@/components/ui/ToastProvider';
import { useAccount } from '@/hooks/useAccount';
import { getErrorCode } from '@/lib/api-client';
import { formatDate } from '@/lib/dates';

import {
  useCertificate,
  useCertificates,
  useDownloadCertificate,
  useMyCourses,
} from '../../hooks/useLearning';
import { useShareLink } from '../../hooks/useShareLink';
import type { Certificate } from '../../schemas';
import { CertificateDetails } from './CertificateDetails';
import { CertificatesRow } from './CertificatesRow';
import { CertificateViewer } from './CertificateViewer';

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

/** CF·01 "Share your achievement": LinkedIn and the link. */
function ShareCard({ certificate }: { certificate: Certificate }) {
  const share = useShareLink();
  if (!certificate.verifyUrl && !certificate.linkedInUrl) return null;
  return (
    <section
      aria-labelledby="share-certificate"
      className="rounded-lg border border-border bg-background p-6 print:hidden"
    >
      <h2 id="share-certificate" className="text-h3 text-heading">
        Share your achievement
      </h2>
      <p className="mt-2 text-body text-muted">
        Add it to your LinkedIn profile or send the link to someone who cheered you on.
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {certificate.linkedInUrl && (
          <ButtonLink
            href={certificate.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer"
            variant="secondary"
            size="sm"
          >
            Add to LinkedIn
          </ButtonLink>
        )}
        {certificate.verifyUrl && (
          <Button
            variant="tertiary"
            size="sm"
            disabled={share.isPending}
            onClick={() =>
              share.mutate({ title: certificate.title, url: certificate.verifyUrl ?? '' })
            }
          >
            Copy link
          </Button>
        )}
      </div>
    </section>
  );
}

function CertificateSkeleton() {
  return (
    <SkeletonGroup
      label="Loading the certificate"
      className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem]"
    >
      <Skeleton tone="page" className="aspect-[4/3] w-full" />
      <div className="flex flex-col gap-6">
        <Skeleton className="h-80 w-full" />
        <Skeleton className="h-40 w-full" />
      </div>
    </SkeletonGroup>
  );
}

/**
 * CF·01 `/certificates/:id`: the member's certificate with its tools, and the page anyone with the
 * link sees (the emails, LinkedIn and "Copy link" all point here).
 */
export function CertificateScreen({ id }: { id: string }) {
  const account = useAccount();
  const isSignedIn = Boolean(account.data);
  const certificate = useCertificate(id);
  const mine = useCertificates(isSignedIn);
  const courses = useMyCourses(isSignedIn);
  const data = certificate.data;
  const isTheirs = Boolean(mine.data?.some((item) => item.id === id));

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
    if (!data) return <CertificateSkeleton />;

    return (
      <>
        <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-end md:justify-between print:hidden">
          <div>
            <p className="inline-flex items-center gap-1 rounded-md bg-success-50 px-2 py-1 text-caption text-success-800">
              <CheckIcon className="size-4" />
              {data.kind === 'program' ? 'Program' : 'Course'} complete ·{' '}
              {formatDate(data.completedAt)}
            </p>
            <h1 className="mt-4 text-h1-mobile text-heading md:text-h1">
              {isTheirs ? 'Your certificate' : 'Certificate of completion'}
            </h1>
            <p className="mt-2 text-body-lg text-muted">
              {data.title} · awarded to {data.fullName}
            </p>
          </div>
          <div className="flex gap-3">
            {isTheirs && data.verifyUrl && <CopyButton certificate={data} />}
            <DownloadButton certificate={data} />
          </div>
        </div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_25rem] lg:items-start">
          <CertificateViewer certificate={data} />
          <div className="flex flex-col gap-6 print:hidden">
            <CertificateDetails certificate={data} />
            {isTheirs && <ShareCard certificate={data} />}
          </div>
        </div>
        {isTheirs && mine.data && (
          <CertificatesRow viewingId={id} earned={mine.data} mine={courses.data} />
        )}
      </>
    );
  }

  return (
    <main className="flex-1 px-6 pt-8 pb-10 md:px-8 lg:px-20 lg:pt-10 print:p-0">
      <div className="mx-auto w-full max-w-7xl">
        {isSignedIn && (
          <Link
            href="/learn"
            className="inline-flex items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-body font-bold text-heading hover:bg-action-hover focus-visible:outline-2 focus-visible:outline-focus print:hidden"
          >
            <ArrowLeftIcon className="size-5" />
            My learning
          </Link>
        )}
        {content()}
      </div>
    </main>
  );
}

/** "Share": the phone's share sheet, or the link copied. */
function CopyButton({ certificate }: { certificate: Certificate }) {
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
