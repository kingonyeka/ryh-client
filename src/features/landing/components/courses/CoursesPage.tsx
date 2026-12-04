import { ComparisonSection } from './ComparisonTable';
import { CourseBrowser } from './CourseBrowser';
import { FeaturedCourse } from './FeaturedCourse';
import { WatchFree } from './WatchFree';

/** Frame 04: courses and programs. */
export function CoursesPage() {
  return (
    <main className="flex-1">
      <CourseBrowser featured={<FeaturedCourse />} />
      <ComparisonSection />
      <WatchFree />
    </main>
  );
}
