import { ShieldIcon } from '@/components/ui/icons';
import { formatDate, formatDayWithYear } from '@/lib/dates';

import type { Certificate } from '../../schemas';

/** The address people check it at, without the scheme: "app.reclaim…/certificates/…". */
function shortLink(url: string | undefined) {
  return url?.replace(/^https?:\/\//, '');
}

type CertificateDetailsProps = {
  certificate: Certificate;
  /** CT·03: the owner sees where people can check it. */
  isOwner: boolean;
};

/** CT·03–05 "Certificate details"; withdrawn ones say since when. */
export function CertificateDetails({ certificate, isOwner }: CertificateDetailsProps) {
  const rows = [
    [certificate.kind === 'program' ? 'Program' : 'Course', certificate.title],
    ['Completed', formatDayWithYear(certificate.completedAt)],
    ['Signed by', `${certificate.signedBy}, ${certificate.signerTitle}`],
    ['What you finished', certificate.achievements],
    ['Certificate ID', certificate.number],
  ] as const;
  const isValid = certificate.valid !== false;

  return (
    <section
      aria-labelledby="certificate-details"
      className="rounded-lg border border-border bg-background p-6"
    >
      <h2 id="certificate-details" className="text-h3 text-heading">
        Certificate details
      </h2>
      <dl className="mt-4 divide-y divide-border border-t border-border">
        {rows.map(([term, value]) => (
          <div key={term} className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
            <dt className="text-body text-muted">{term}</dt>
            <dd className="text-body font-semibold text-heading">{value}</dd>
          </div>
        ))}
        {!isValid && (
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-3">
            <dt className="text-body text-muted">Status</dt>
            <dd className="text-body font-semibold text-error-700">
              Withdrawn{certificate.revokedAt ? ` ${formatDate(certificate.revokedAt)}` : ''}
            </dd>
          </div>
        )}
      </dl>
      {isValid && isOwner && (
        <p className="mt-2 flex gap-3 rounded-lg bg-success-50 p-4">
          <ShieldIcon className="mt-0.5 size-5 shrink-0 text-success-800" />
          <span>
            <span className="block text-label font-bold text-success-800">
              Verified certificate
            </span>
            {certificate.verifyUrl && (
              <span className="block text-caption break-all text-success-800">
                Anyone with the link can check it at {shortLink(certificate.verifyUrl)}
              </span>
            )}
          </span>
        </p>
      )}
    </section>
  );
}
