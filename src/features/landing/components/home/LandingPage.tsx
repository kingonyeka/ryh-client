import type { Cohort, FaqEntry, MemberReview } from '../../types';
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
export function LandingPage({
  cohort,
  faqs = LANDING_FAQ,
  reviews,
}: {
  cohort: Cohort;
  /** The admin app's FAQs and testimonials when it has them (loadHomeContent). */
  faqs?: readonly FaqEntry[];
  reviews?: readonly MemberReview[];
}) {
  return (
    <main className="flex-1">
      <LandingHero reviews={reviews} />
      <ScrollReveal>
        <DriversSection />
        <ConsultationsSection />
        <CoachingTeaser cohort={cohort} />
        <CoursesTeaser />
        <MemberStories />
        <FaqSection entries={faqs} />
        <ClosingCta />
      </ScrollReveal>
    </main>
  );
}
