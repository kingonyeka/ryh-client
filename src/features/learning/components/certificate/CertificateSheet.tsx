import Image from 'next/image';

import { StarIcon } from '@/components/ui/icons';
import { formatDate } from '@/lib/dates';
import { cn } from '@/lib/utils';

import type { Certificate } from '../../schemas';

/** "12 / 12 weeks" for the program, "48 / 48 lessons" for a course, from what the API says. */
export function badgeOf(certificate: Pick<Certificate, 'kind' | 'summary' | 'achievements'>) {
  const weeks = /(\d+) weeks/.exec(certificate.summary)?.[1];
  if (certificate.kind === 'program' && weeks)
    return { count: `${weeks} / ${weeks}`, unit: 'weeks' };
  const lessons = /(\d+) lessons/.exec(certificate.achievements)?.[1];
  return lessons ? { count: `${lessons} / ${lessons}`, unit: 'lessons' } : undefined;
}

type CertificateSheetProps = { certificate: Certificate; className?: string };

/** CF·01's certificate, as the PDF draws it (the PDF is the official copy). */
export function CertificateSheet({ certificate, className }: CertificateSheetProps) {
  const badge = badgeOf(certificate);
  const isRevoked = certificate.valid === false;

  return (
    <figure
      aria-label={`Certificate ${certificate.number}${isRevoked ? ', no longer valid' : ''}`}
      className={cn(
        'relative rounded-lg bg-background p-3 shadow-raised print:shadow-none',
        className,
      )}
    >
      {isRevoked && (
        // CT·05's stamp, over the greyed sheet.
        <span
          aria-hidden="true"
          className="absolute bottom-1/4 left-1/5 z-10 -rotate-6 rounded-md bg-error-700 px-5 py-2 text-title font-bold tracking-wide text-on-primary uppercase shadow-raised"
        >
          No longer valid
        </span>
      )}
      <div
        className={cn(
          'rounded-md border-2 border-orange-100 p-6 md:p-10',
          isRevoked && 'opacity-60 grayscale',
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <Image
            src="/brand/reclaim-logo-dark.png"
            alt="Reclaim Your Health"
            width={574}
            height={144}
            className="h-10 w-auto"
          />
          <p className="rounded-full bg-slate-100 px-3 py-1 text-caption text-muted">
            No. {certificate.number}
          </p>
        </div>
        <p className="mt-10 text-label font-bold text-accent">Certificate of completion</p>
        <p className="mt-2 text-body-lg text-muted">This is to celebrate that</p>
        <p className="mt-2 text-h1-mobile font-bold break-words text-heading md:text-display">
          {certificate.fullName}
        </p>
        <p className="mt-3 text-body-lg text-foreground md:text-h3 md:font-normal">
          {certificate.summary}
        </p>
        {certificate.tags.length > 0 && (
          <ul className="mt-5 flex flex-wrap gap-2">
            {certificate.tags.map((tag) => (
              <li key={tag} className="rounded-full bg-slate-100 px-3 py-1 text-caption text-muted">
                {tag}
              </li>
            ))}
          </ul>
        )}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-6">
          <div className="flex flex-wrap gap-10">
            <p className="min-w-40 border-t border-border pt-3">
              <span className="block text-h3 text-heading">{certificate.signedBy}</span>
              <span className="block text-caption text-muted">{certificate.signerTitle}</span>
            </p>
            <p className="min-w-40 border-t border-border pt-3">
              <span className="block text-title text-heading">
                {formatDate(certificate.completedAt)}
              </span>
              <span className="block text-caption text-muted">Date completed</span>
            </p>
          </div>
          <span className="flex size-28 shrink-0 flex-col items-center justify-center rounded-full border-8 border-primary bg-brand-deep text-on-brand">
            <StarIcon className="size-5 text-primary" />
            {badge && (
              <>
                <span className="text-label font-bold">{badge.count}</span>
                <span className="text-eyebrow uppercase">{badge.unit}</span>
              </>
            )}
          </span>
        </div>
      </div>
    </figure>
  );
}
