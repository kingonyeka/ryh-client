import { ButtonLink } from '@/components/ui/ButtonLink';

import { MARKETING_ROUTES } from '../../constants';

/** "Still have a question?" at the end of every legal page. */
export function LegalHelpCard() {
  return (
    <aside
      data-reveal
      className="mt-2 flex flex-col gap-4 rounded-xl bg-brand-deep p-6 md:flex-row md:items-center md:justify-between"
    >
      <div>
        <p className="text-body-md font-semibold text-on-brand">Still have a question?</p>
        <p className="mt-1 text-caption text-on-brand-muted">
          Our care team replies within one working day.
        </p>
      </div>
      <ButtonLink href={MARKETING_ROUTES.contact} size="md" className="text-label md:w-46">
        Contact us
      </ButtonLink>
    </aside>
  );
}
