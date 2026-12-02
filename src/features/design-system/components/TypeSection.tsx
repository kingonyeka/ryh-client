import { cn } from '@/lib/utils';

import { TYPE_SCALE } from '../constants';
import { PreviewSection } from './PreviewSection';

const SAMPLE = 'A healthier next chapter.';

export function TypeSection() {
  return (
    <PreviewSection
      id="type"
      title="Plus Jakarta Sans"
      description="Human, clear and confident. Regular for reading; Bold for hierarchy and controls."
    >
      <dl className="flex flex-col gap-6">
        {TYPE_SCALE.map(({ name, className, spec }) => (
          <div key={name} className="flex flex-col gap-1 md:flex-row md:items-baseline md:gap-8">
            <dt className="shrink-0 md:w-40">
              <span className="block text-label text-heading">{name}</span>
              <span className="block text-caption text-muted">{spec}</span>
            </dt>
            <dd className={cn('min-w-0 text-heading', className)}>{SAMPLE}</dd>
          </div>
        ))}
      </dl>
    </PreviewSection>
  );
}
