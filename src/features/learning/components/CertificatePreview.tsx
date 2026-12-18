import Image from 'next/image';

import { cn } from '@/lib/utils';

import type { Certificate } from '../schemas';

const LONG_DATE = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

type CertificatePreviewProps = { certificate: Certificate; className?: string };

/** The certificate as a small sheet (L·A8). The PDF is the real one. */
export function CertificatePreview({ certificate, className }: CertificatePreviewProps) {
  return (
    <figure
      aria-label={`Certificate ${certificate.number}`}
      className={cn(
        'rounded-lg border-4 border-orange-100 bg-background p-6 text-left shadow-raised md:p-8',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <Image
          src="/brand/reclaim-logo-dark.png"
          alt="Reclaim Your Health"
          width={574}
          height={144}
          className="h-8 w-auto"
        />
        <p className="text-caption text-muted">No. {certificate.number}</p>
      </div>
      <p className="mt-4 text-overline text-accent uppercase">Certificate of completion</p>
      <p className="mt-2 text-caption text-muted">This certifies that</p>
      <p className="mt-2 text-h2 text-heading md:text-tagline">{certificate.fullName}</p>
      <p className="mt-2 text-body-sm text-muted">{certificate.summary}</p>
      <div className="mt-6 flex items-end gap-6">
        <p className="border-t border-border pt-2">
          <span className="block text-label text-heading">{certificate.signedBy}</span>
          <span className="block text-caption text-muted">{certificate.signerTitle}</span>
        </p>
        <p className="border-t border-border pt-2">
          <span className="block text-label text-heading">
            {LONG_DATE.format(new Date(certificate.completedAt))}
          </span>
          <span className="block text-caption text-muted">Date completed</span>
        </p>
      </div>
    </figure>
  );
}
