import { LANDING_FAQ } from '../../content/faq';
import { FaqSection } from '../shared/FaqSection';

import { ClosingCta } from './ClosingCta';
import { CoachingTeaser } from './CoachingTeaser';
import { ConsultationsSection } from './ConsultationsSection';
import { CoursesTeaser } from './CoursesTeaser';
import { DriversSection } from './DriversSection';
import { LandingHero } from './LandingHero';
import { MemberStories } from './MemberStories';

/** A1 landing page. */
export function LandingPage() {
  return (
    <main className="flex-1">
      <LandingHero />
      <DriversSection />
      <ConsultationsSection />
      <CoachingTeaser />
      <CoursesTeaser />
      <MemberStories />
      <FaqSection entries={LANDING_FAQ} />
      <ClosingCta />
    </main>
  );
}
