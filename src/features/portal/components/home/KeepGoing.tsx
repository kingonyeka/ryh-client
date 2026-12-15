import { ButtonLink } from '@/components/ui/ButtonLink';
import { StethoscopeIcon } from '@/components/ui/icons';

import { PORTAL_ACTIONS } from '../../constants';

const TITLE_ID = 'keep-going-title';

/**
 * D·04 "Keep what you've built". Only the check-in is shown: the API has no Maintenance plan or
 * 90-day Roadmap yet.
 */
export function KeepGoing() {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="mt-6 rounded-lg border border-border bg-background p-5 md:p-8"
    >
      <p className="text-overline text-accent uppercase">What&apos;s next</p>
      <h2 id={TITLE_ID} className="mt-1 text-h3 text-heading md:text-h2">
        Keep what you&apos;ve built
      </h2>
      <div className="mt-5 flex flex-col gap-4 rounded-lg bg-surface p-4 md:flex-row md:items-center md:px-5">
        <span
          aria-hidden="true"
          className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-background text-heading"
        >
          <StethoscopeIcon className="size-6" />
        </span>
        <div className="flex-1">
          <h3 className="text-body-lg font-semibold text-heading">
            Graduation check-in with Dr. Dieter
          </h3>
          <p className="mt-1 text-body text-muted">
            Review your numbers and set your plan for the next 3 months.
          </p>
        </div>
        <ButtonLink href={PORTAL_ACTIONS.book} variant="secondary" size="md" className="md:px-5">
          Book check-in
        </ButtonLink>
      </div>
    </section>
  );
}
