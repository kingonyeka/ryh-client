import { CoachingHero } from './CoachingHero';
import { FitCheck } from './FitCheck';
import { PlacesSection } from './PlacesSection';

/** Frame 03: the 12-Week Metabolic Reset. The curriculum, week, coach and FAQ come next. */
export function CoachingPage() {
  return (
    <main className="flex-1">
      <CoachingHero />
      <FitCheck />
      <PlacesSection />
    </main>
  );
}
