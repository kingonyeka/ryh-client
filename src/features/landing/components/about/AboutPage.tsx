import { AboutCta } from './AboutCta';
import { AboutHero } from './AboutHero';
import { HowWeWork } from './HowWeWork';
import { PhysicianSection } from './PhysicianSection';
import { StorySection } from './StorySection';
import { ValuesSection } from './ValuesSection';
import { ScrollReveal } from '../shared/ScrollReveal';

/** Frame 02: About Reclaim and Dr. Dieter. */
export function AboutPage() {
  return (
    <main className="flex-1">
      <AboutHero />
      <ScrollReveal>
        <ValuesSection />
        <StorySection />
        <PhysicianSection />
        <HowWeWork />
        <AboutCta />
      </ScrollReveal>
    </main>
  );
}
