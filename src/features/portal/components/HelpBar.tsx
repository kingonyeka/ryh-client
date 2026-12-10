import { ButtonLink } from '@/components/ui/ButtonLink';
import { MessageIcon } from '@/components/ui/icons';

import { PORTAL_ACTIONS } from '../constants';

/** D·00 bottom bar: a nudge towards the assessment for members who aren't sure. */
export function HelpBar() {
  return (
    <section
      aria-label="Help getting started"
      className="mt-7 flex flex-col gap-4 rounded-lg border border-border bg-background px-5 py-4 md:flex-row md:items-center md:gap-3"
    >
      <div className="flex flex-1 items-center gap-3">
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-surface text-heading"
        >
          <MessageIcon className="size-5" />
        </span>
        <p className="text-body text-heading">
          Not sure where to start? Dr. Dieter&apos;s team answers questions within a day.
        </p>
      </div>
      <ButtonLink href={PORTAL_ACTIONS.assessment} size="md" className="w-full md:w-auto md:px-6">
        Take the free assessment
      </ButtonLink>
    </section>
  );
}
