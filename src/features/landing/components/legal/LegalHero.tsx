import { ClockIcon } from '@/components/ui/icons';
import { SegmentedLinks } from '@/components/ui/SegmentedLinks';

import { LEGAL_TABS } from '../../constants';
import type { LegalDoc } from '../../types';

const UPDATED_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

type LegalHeroProps = { doc: LegalDoc; currentHref: string };

/** Navy opening of a legal page: title, last updated, summary and the three legal tabs. */
export function LegalHero({ doc, currentHref }: LegalHeroProps) {
  return (
    <section className="bg-brand-deep">
      <div className="mx-auto max-w-360 px-6 pt-16 pb-12 md:px-10 lg:px-20 lg:pt-18 3xl:max-w-400">
        <p className="text-overline text-primary uppercase">Legal</p>
        <h1 className="mt-8 text-display text-on-brand md:text-display-lg">{doc.title}</h1>
        <p className="mt-6 flex items-center gap-2 text-caption text-on-brand-muted">
          <ClockIcon className="size-4" />
          Last updated {UPDATED_FORMAT.format(new Date(`${doc.updated}T00:00:00Z`))}
        </p>
        <p className="mt-4 max-w-192 text-body-md text-on-brand-muted">{doc.intro}</p>
        <SegmentedLinks
          label="Legal documents"
          items={LEGAL_TABS}
          currentHref={currentHref}
          className="mt-4"
        />
      </div>
    </section>
  );
}
