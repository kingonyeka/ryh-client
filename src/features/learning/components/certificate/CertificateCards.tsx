import { ButtonLink } from '@/components/ui/ButtonLink';
import { ShieldIcon } from '@/components/ui/icons';
import { formatDate } from '@/lib/dates';
import { CONTACT_EMAIL } from '@/lib/site-contact';

import { courseHref } from '../../course-format';
import type { Certificate, CourseCard } from '../../schemas';

/** CT·04 "Verified certificate", or CT·05 "This certificate is no longer valid". */
export function CertificateBanner({ certificate }: { certificate: Certificate }) {
  const isRevoked = certificate.valid === false;
  return (
    <div
      role={isRevoked ? 'alert' : 'status'}
      className={
        isRevoked
          ? 'flex gap-4 rounded-md bg-error-50 px-6 py-5'
          : 'flex gap-4 rounded-md bg-success-50 px-6 py-5'
      }
    >
      <ShieldIcon
        aria-hidden="true"
        className={
          isRevoked
            ? 'mt-1 size-5 shrink-0 text-error-700'
            : 'mt-1 size-5 shrink-0 text-success-800'
        }
      />
      <div>
        <p className={isRevoked ? 'text-title text-error-700' : 'text-title text-success-800'}>
          {isRevoked ? 'This certificate is no longer valid' : 'Verified certificate'}
        </p>
        <p className="mt-1 text-body text-heading">
          {isRevoked
            ? `Reclaim Your Health withdrew certificate ${certificate.number}${
                certificate.revokedAt ? ` on ${formatDate(certificate.revokedAt)}` : ''
              }. It can't be used as proof of completion.`
            : `Reclaim Your Health issued certificate ${certificate.number} to ${certificate.fullName} on ${formatDate(certificate.completedAt)}.`}
        </p>
        {isRevoked && certificate.revokeReason && (
          <p className="mt-1 text-body text-heading">Reason: {certificate.revokeReason}</p>
        )}
      </div>
    </div>
  );
}

type WhatsNextProps = { course: CourseCard; price: string | undefined };

/** CT·03 "What's next": a course they don't have yet. */
export function WhatsNextCard({ course, price }: WhatsNextProps) {
  const detail = [`${course.lessons} lessons`, course.tier === 'free' ? 'Free' : price]
    .filter(Boolean)
    .join(' · ');
  return (
    <section aria-labelledby="whats-next" className="rounded-lg bg-orange-50 p-6 print:hidden">
      <p className="text-overline text-accent uppercase">What&apos;s next</p>
      <h2 id="whats-next" className="mt-3 text-title text-heading">
        Keep going with {course.title}
      </h2>
      <p className="mt-3 text-caption text-foreground">{detail}</p>
      <ButtonLink href={courseHref(course.slug)} size="sm" className="mt-4">
        View course
      </ButtonLink>
    </section>
  );
}

/** CT·04 "Who can see this", or CT·05 "Questions about this certificate?". */
export function AboutCertificateCard({ certificate }: { certificate: Certificate }) {
  const isRevoked = certificate.valid === false;
  return (
    <section
      aria-labelledby="about-certificate"
      className="rounded-lg border border-border bg-background p-6 print:hidden"
    >
      <h2 id="about-certificate" className="text-h3 text-heading">
        {isRevoked ? 'Questions about this certificate?' : 'Who can see this'}
      </h2>
      <p className="mt-4 text-body text-muted">
        {isRevoked ? (
          <>
            Contact{' '}
            <a href={`mailto:${CONTACT_EMAIL}`} className="font-semibold text-heading underline">
              {CONTACT_EMAIL}
            </a>{' '}
            and quote {certificate.number}.
          </>
        ) : (
          "Anyone with this link can check that the certificate is real. They don't need an account."
        )}
      </p>
    </section>
  );
}
