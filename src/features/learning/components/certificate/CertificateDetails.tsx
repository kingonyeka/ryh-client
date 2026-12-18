import { ShieldIcon } from '@/components/ui/icons';
import { formatDayWithYear } from '@/lib/dates';

import type { Certificate } from '../../schemas';

/** The address people check it at, without the scheme: "app.reclaim…/certificates/…". */
function shortLink(url: string | undefined) {
  return url?.replace(/^https?:\/\//, '');
}

/** CF·01 "Certificate details", and whether it's still valid. */
export function CertificateDetails({ certificate }: { certificate: Certificate }) {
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
      </dl>
      {isValid ? (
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
      ) : (
        <p
          role="alert"
          className="mt-2 rounded-lg bg-error-50 p-4 text-label font-bold text-error-800"
        >
          This certificate is no longer valid.
        </p>
      )}
    </section>
  );
}
