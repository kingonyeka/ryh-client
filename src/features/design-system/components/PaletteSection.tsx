import { PALETTE } from '../constants';
import { PreviewSection } from './PreviewSection';
import { SwatchList } from './SwatchList';

export function PaletteSection() {
  return (
    <PreviewSection
      id="palette"
      title="Palette"
      description="Raw colours, named as in the design system. Components use the semantic aliases below, never these directly."
    >
      {PALETTE.map(({ group, swatches }) => (
        <div key={group}>
          <h3 className="text-title text-heading">{group}</h3>
          <SwatchList swatches={swatches} className="mt-4 lg:grid-cols-9" />
        </div>
      ))}
    </PreviewSection>
  );
}
