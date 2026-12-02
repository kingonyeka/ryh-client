import { cn } from '@/lib/utils';

import { RADII, SHADOWS, SPACING } from '../constants';
import { PreviewSection } from './PreviewSection';

export function ShapeSection() {
  return (
    <PreviewSection
      id="shape"
      title="Space, shape and elevation"
      description="4px base. 24px between fields, 48–64px page padding. Cards use an 8px radius."
    >
      <div className="grid gap-12 lg:grid-cols-3">
        <div>
          <h3 className="text-title text-heading">Space</h3>
          <ul className="mt-4 flex flex-col gap-3">
            {SPACING.map(({ px, className }) => (
              <li key={px} className="flex items-center gap-4">
                <span aria-hidden="true" className={cn('h-4 rounded-sm bg-brand', className)} />
                <span className="text-caption text-muted">{px}px</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-title text-heading">Radius</h3>
          <ul className="mt-4 grid grid-cols-2 gap-4">
            {RADII.map(({ name, className }) => (
              <li key={name} className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    'size-12 shrink-0 border border-border-field bg-surface',
                    className,
                  )}
                />
                <span className="text-caption text-muted">{name}</span>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-title text-heading">Elevation</h3>
          <ul className="mt-4 flex flex-col gap-6">
            {SHADOWS.map(({ name, className }) => (
              <li
                key={name}
                className={cn(
                  'rounded-lg bg-background px-4 py-3 text-label text-heading',
                  className,
                )}
              >
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </PreviewSection>
  );
}
