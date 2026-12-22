import { DRIVERS_SECTION } from '../../content/drivers';
import { SectionHeader } from '../shared/SectionHeader';

import { DriverExplorer } from './DriverExplorer';

const TITLE_ID = 'drivers-title';

/**
 * A1 "Why weight gets stuck": the section header and the six-driver explorer, in the official
 * navy and orange palette (user).
 */
export function DriversSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="px-6 py-16 md:px-10 md:py-20 lg:px-page lg:py-24">
        <SectionHeader
          eyebrow={DRIVERS_SECTION.eyebrow}
          title={DRIVERS_SECTION.title}
          intro={DRIVERS_SECTION.intro}
          titleId={TITLE_ID}
          introClassName="text-navy-700"
          className="border-b border-navy-100 pb-6"
        />
        <DriverExplorer />
      </div>
    </section>
  );
}
