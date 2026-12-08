import type { LegalDoc } from '../../types';

import { LegalHelpCard } from './LegalHelpCard';
import { LegalHero } from './LegalHero';
import { LegalSection } from './LegalSection';
import { LegalToc } from './LegalToc';
import { sectionNumber } from './section-number';
import { ScrollReveal } from '../shared/ScrollReveal';

type LegalPageProps = {
  doc: LegalDoc;
  /** This page's route, for the tab marked current. */
  currentHref: string;
};

/** Frames 07–09: Privacy policy, Terms of use and Medical disclaimer share this layout. */
export function LegalPage({ doc, currentHref }: LegalPageProps) {
  return (
    <main className="flex-1">
      <ScrollReveal>
        <LegalHero doc={doc} currentHref={currentHref} />
        <div className="mx-auto flex max-w-360 flex-col gap-8 px-6 pt-10 pb-20 md:px-10 lg:flex-row lg:gap-16 lg:px-20 lg:pt-14 lg:pb-24 3xl:max-w-400">
          <LegalToc sections={doc.sections} />
          <div className="min-w-0 flex-1">
            {doc.sections.map((section, index) => (
              <LegalSection key={section.id} section={section} number={sectionNumber(index)} />
            ))}
            <LegalHelpCard />
          </div>
        </div>
      </ScrollReveal>
    </main>
  );
}
