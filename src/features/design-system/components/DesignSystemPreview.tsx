import { ButtonMatrix } from './ButtonMatrix';
import { FeedbackSection } from './FeedbackSection';
import { FieldStates } from './FieldStates';
import { LoadingSection } from './LoadingSection';
import { PaletteSection } from './PaletteSection';
import { ShapeSection } from './ShapeSection';
import { ThemeSection } from './ThemeSection';
import { TypeSection } from './TypeSection';

/** Development-only page that shows every token and component state in one place. */
export function DesignSystemPreview() {
  return (
    <main className="mx-auto flex w-full max-w-360 flex-col gap-12 px-6 py-12 md:px-8 lg:px-16 3xl:max-w-400">
      <header>
        <p className="text-eyebrow text-muted uppercase">
          Reclaim Your Health <span aria-hidden="true">/</span> Design system
        </p>
        <h1 className="mt-2 text-h1-mobile text-heading md:text-h1">Design system</h1>
        <p className="mt-2 text-body-lg text-muted">
          The visual language for a healthier next chapter: reassuring, intentional, inclusive.
        </p>
      </header>
      <PaletteSection />
      <ThemeSection />
      <TypeSection />
      <ShapeSection />
      <ButtonMatrix />
      <FieldStates />
      <FeedbackSection />
      <LoadingSection />
    </main>
  );
}
