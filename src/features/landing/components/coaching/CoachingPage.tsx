import type { Cohort, FaqEntry } from '../../types';
import { COACHING_FAQ } from '../../content/faq';
import { FaqSection } from '../shared/FaqSection';
import { ScrollReveal } from '../shared/ScrollReveal';

import { CoachAndQuote } from './CoachAndQuote';
import { CoachingHero } from './CoachingHero';
import { FitCheck } from './FitCheck';
import { ModulesSection } from './ModulesSection';
import { PlacesSection } from './PlacesSection';
import { WeekSection } from './WeekSection';

/** Frame 03: the 12-Week Metabolic Reset. */
export function CoachingPage({
  cohort,
  faqs = COACHING_FAQ,
}: {
  cohort: Cohort;
  /** The admin app's program FAQs when it has them (loadProgramFaqs). */
  faqs?: readonly FaqEntry[];
}) {
  return (
    <main className="flex-1">
      <ScrollReveal>
        <CoachingHero cohort={cohort} />
        <FitCheck />
        <PlacesSection cohort={cohort} />
        <ModulesSection />
        <WeekSection />
        <CoachAndQuote />
        <FaqSection entries={faqs} variant="coaching" />
      </ScrollReveal>
    </main>
  );
}
