'use client';

import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';

import { useShareLink } from '../../hooks/useShareLink';
import type { Certificate } from '../../schemas';

/** CT·03 "Share your achievement": LinkedIn and the link. */
export function ShareCard({ certificate }: { certificate: Certificate }) {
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
      <p className="mt-4 text-body text-muted">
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
