import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { StethoscopeIcon } from '@/components/ui/icons';

import { CONSULTATION_FIRST_HREF, SAFETY_CHECK } from '../content';

/** Any "yes" in the safety check: a consultation first, or another go at the answers (user). */
export function NotEligibleCard({ onChangeAnswers }: { onChangeAnswers: () => void }) {
  return (
    <section
      aria-labelledby="not-eligible-title"
      className="rounded-lg border border-border bg-background p-6 md:p-8"
    >
      <span className="flex size-12 items-center justify-center rounded-md bg-accent-subtle text-orange-700">
        <StethoscopeIcon className="size-6" />
      </span>
      <h2 id="not-eligible-title" className="mt-5 text-h3 text-heading">
        {SAFETY_CHECK.notEligibleTitle}
      </h2>
      <p className="mt-2 text-body-md text-muted">{SAFETY_CHECK.notEligibleBody}</p>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <ButtonLink href={CONSULTATION_FIRST_HREF} size="md">
          {SAFETY_CHECK.book}
        </ButtonLink>
        <Button variant="tertiary" size="md" onClick={onChangeAnswers}>
          {SAFETY_CHECK.change}
        </Button>
      </div>
    </section>
  );
}
