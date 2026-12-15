'use client';

import Image from 'next/image';

import { Button } from '@/components/ui/Button';
import { CheckIcon, StarIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/ToastProvider';
import { useDownloadCertificate, type Certificate } from '@/features/learning';

import { formatDayAndMonth } from '../../format';

const TITLE_ID = 'home-hero-title';
/** "46 lessons" → 46 and "lessons". */
const ACHIEVEMENT_PATTERN = /^(\d+)\s+(.+)$/;
const SMALL_PRINT = 'text-eyebrow font-normal text-muted';
const CHIP = 'rounded-full bg-slate-100 px-2';

function achievementTiles(achievements: string) {
  return achievements.split(' · ').flatMap((item) => {
    const match = ACHIEVEMENT_PATTERN.exec(item.trim());
    return match?.[1] && match[2] ? [{ value: match[1], label: match[2] }] : [];
  });
}

/** A small drawing of the certificate. Decorative: the page says the same in words. */
function CertificatePreview({ certificate }: { certificate: Certificate }) {
  return (
    <div
      aria-hidden="true"
      className="hidden w-95 shrink-0 rotate-3 rounded-lg bg-background p-2 shadow-overlay lg:block"
    >
      <div className="flex h-78 flex-col rounded-md border border-orange-100 p-5">
        <div className="flex items-center justify-between gap-3">
          <Image
            src="/brand/reclaim-logo-dark.png"
            alt=""
            width={574}
            height={144}
            className="h-6 w-auto"
          />
          <span className={`${SMALL_PRINT} ${CHIP}`}>No. {certificate.number}</span>
        </div>
        <p className="mt-4 text-eyebrow text-accent">Certificate of completion</p>
        <p className={SMALL_PRINT}>This is to celebrate that</p>
        <p className="mt-1 truncate text-h2 text-foreground">{certificate.fullName}</p>
        <p className={`mt-1 line-clamp-2 ${SMALL_PRINT}`}>{certificate.summary}</p>
        <p className="mt-2 flex flex-wrap gap-1">
          {certificate.tags.map((tag) => (
            <span key={tag} className={`${SMALL_PRINT} ${CHIP}`}>
              {tag}
            </span>
          ))}
        </p>
        <div className="mt-auto flex items-end justify-between">
          <p className="text-eyebrow text-foreground">
            {certificate.signedBy}
            <span className={`block ${SMALL_PRINT}`}>{certificate.signerTitle}</span>
          </p>
          <span className="flex size-14 items-center justify-center rounded-full border-4 border-primary bg-brand-deep text-on-brand">
            <StarIcon />
          </span>
        </div>
      </div>
    </div>
  );
}

/** D·04: the 12-week program is done and the certificate is ready. */
export function CertificateHero({ certificate }: { certificate: Certificate }) {
  const toast = useToast();
  const download = useDownloadCertificate(certificate);
  const tiles = achievementTiles(certificate.achievements);

  function handleDownload() {
    download.mutate(undefined, {
      onError: () =>
        toast.show({
          title: "We couldn't download your certificate",
          description: 'Please check your connection and try again.',
        }),
    });
  }

  return (
    <section
      aria-labelledby={TITLE_ID}
      className="flex items-center justify-between gap-12 overflow-hidden rounded-lg bg-brand-deep p-6 md:p-10"
    >
      <div className="flex min-w-0 flex-1 flex-col items-start">
        <p className="inline-flex items-center gap-2 rounded-md bg-success-50 px-3 py-1 text-caption font-semibold text-success-800 uppercase">
          <CheckIcon className="size-4" />
          Course complete · {formatDayAndMonth(certificate.completedAt)}
        </p>
        <h2 id={TITLE_ID} className="mt-6 text-h2 text-on-brand md:text-h1">
          {certificate.title}
        </h2>
        <p className="mt-4 max-w-126 text-body-lg text-on-brand-muted">
          Every week finished. Your certificate is ready to download and share.
        </p>
        {tiles.length > 0 && (
          <ul aria-label="What you finished" className="mt-5 flex flex-wrap gap-3">
            {tiles.map(({ value, label }) => (
              <li key={label} className="rounded-lg bg-brand px-4 py-3 text-on-brand">
                <span className="block text-h1-mobile">{value}</span>{' '}
                <span className="block text-caption">{label}</span>
              </li>
            ))}
          </ul>
        )}
        <div className="mt-5 w-full md:w-auto">
          <Button
            size="md"
            isFullWidth
            isLoading={download.isPending}
            loadingLabel="Downloading your certificate…"
            onClick={handleDownload}
            className="md:px-12"
          >
            Download certificate
          </Button>
        </div>
      </div>
      <CertificatePreview certificate={certificate} />
    </section>
  );
}
