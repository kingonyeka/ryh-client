import { CoachingTeaser } from './CoachingTeaser';
import { DriversSection } from './DriversSection';
import { LandingHero } from './LandingHero';
import { MemberStories } from './MemberStories';

/** A1 landing page. Sections are added slice by slice (drivers, coaching, stories, FAQ). */
export function LandingPage() {
  return (
    <main className="flex-1">
      <LandingHero />
      <DriversSection />
      <CoachingTeaser />
      <MemberStories />
    </main>
  );
}
