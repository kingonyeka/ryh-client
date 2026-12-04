import { DRIVERS_SECTION } from '../../content/drivers';
import { SectionHeader } from '../shared/SectionHeader';

import { DriverExplorer } from './DriverExplorer';

const TITLE_ID = 'drivers-title';

/** A1 "Why weight gets stuck": the section header and the six-driver explorer. */
export function DriversSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 lg:px-20 lg:py-20">
        <SectionHeader
          eyebrow={DRIVERS_SECTION.eyebrow}
          title={DRIVERS_SECTION.title}
          intro={DRIVERS_SECTION.intro}
          titleId={TITLE_ID}
        />
        <DriverExplorer />
      </div>
    </section>
  );
}
