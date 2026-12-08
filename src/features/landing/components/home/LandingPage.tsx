import type { Cohort } from '../../types';
import { LANDING_FAQ } from '../../content/faq';
import { FaqSection } from '../shared/FaqSection';

import { ClosingCta } from './ClosingCta';
import { CoachingTeaser } from './CoachingTeaser';
import { ConsultationsSection } from './ConsultationsSection';
import { CoursesTeaser } from './CoursesTeaser';
import { DriversSection } from './DriversSection';
import { LandingHero } from './LandingHero';
import { MemberStories } from './MemberStories';
import { ScrollReveal } from '../shared/ScrollReveal';

/** A1 landing page; the sections after the hero reveal as they scroll in. */
export function LandingPage({ cohort }: { cohort: Cohort }) {
  return (
    <main className="flex-1">
      <LandingHero />
      <ScrollReveal>
        <DriversSection />
        <ConsultationsSection />
        <CoachingTeaser cohort={cohort} />
        <CoursesTeaser />
        <MemberStories />
        <FaqSection entries={LANDING_FAQ} />
        <ClosingCta />
      </ScrollReveal>
    </main>
  );
}
