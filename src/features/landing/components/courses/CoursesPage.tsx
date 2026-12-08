import { ComparisonSection } from './ComparisonTable';
import { CourseBrowser } from './CourseBrowser';
import { FeaturedCourse } from './FeaturedCourse';
import { WatchFree } from './WatchFree';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 04: courses and programs. */
export function CoursesPage() {
  return (
    <main className="flex-1">
      <ScrollReveal>
        <CourseBrowser featured={<FeaturedCourse />} />
        <ComparisonSection />
        <WatchFree />
      </ScrollReveal>
    </main>
  );
}
