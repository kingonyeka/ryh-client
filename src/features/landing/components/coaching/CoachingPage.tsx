import { COACHING_FAQ } from '../../content/faq';
import { FaqSection } from '../shared/FaqSection';

import { CoachAndQuote } from './CoachAndQuote';
import { CoachingHero } from './CoachingHero';
import { FitCheck } from './FitCheck';
import { ModulesSection } from './ModulesSection';
import { PlacesSection } from './PlacesSection';
import { WeekSection } from './WeekSection';

/** Frame 03: the 12-Week Metabolic Reset. */
export function CoachingPage() {
  return (
    <main className="flex-1">
      <CoachingHero />
      <FitCheck />
      <PlacesSection />
      <ModulesSection />
      <WeekSection />
      <CoachAndQuote />
      <FaqSection entries={COACHING_FAQ} variant="coaching" />
    </main>
  );
}
