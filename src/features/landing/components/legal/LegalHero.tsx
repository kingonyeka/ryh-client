import { ClockIcon } from '@/components/ui/icons';
import { SegmentedLinks } from '@/components/ui/SegmentedLinks';
import { cn } from '@/lib/utils';

import { LEGAL_TABS } from '../../constants';
import type { LegalDoc } from '../../types';
import { ENTRANCE_CLASS, entrance } from '../shared/hero-entrance';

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
        <p
          style={entrance(0)}
          className={cn('text-overline text-primary uppercase', ENTRANCE_CLASS)}
        >
          Legal
        </p>
        <h1
          style={entrance(1)}
          className={cn('mt-8 text-display text-on-brand md:text-display-lg', ENTRANCE_CLASS)}
        >
          {doc.title}
        </h1>
        <p
          style={entrance(2)}
          className={cn(
            'mt-6 flex items-center gap-2 text-caption text-on-brand-muted',
            ENTRANCE_CLASS,
          )}
        >
          <ClockIcon className="size-4" />
          Last updated {UPDATED_FORMAT.format(new Date(`${doc.updated}T00:00:00Z`))}
        </p>
        <p
          style={entrance(3)}
          className={cn('mt-4 max-w-192 text-body-md text-on-brand-muted', ENTRANCE_CLASS)}
        >
          {doc.intro}
        </p>
        <div style={entrance(4)} className={ENTRANCE_CLASS}>
          <SegmentedLinks
            label="Legal documents"
            items={LEGAL_TABS}
            currentHref={currentHref}
            className="mt-4"
          />
        </div>
      </div>
    </section>
  );
}
