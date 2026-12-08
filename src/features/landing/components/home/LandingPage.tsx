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

/** A1 landing page. Sections reveal on scroll through the marketing template. */
export function LandingPage({ cohort }: { cohort: Cohort }) {
  return (
    <main className="flex-1">
      <LandingHero />
      <DriversSection />
      <ConsultationsSection />
      <CoachingTeaser cohort={cohort} />
      <CoursesTeaser />
      <MemberStories />
      <FaqSection entries={LANDING_FAQ} />
      <ClosingCta />
    </main>
  );
}
