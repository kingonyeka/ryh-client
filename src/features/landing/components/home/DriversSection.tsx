import { DRIVERS_SECTION } from '../../content/drivers';
import { SectionHeader } from '../shared/SectionHeader';

import { DriverExplorer } from './DriverExplorer';

const TITLE_ID = 'drivers-title';

/** A1 "Why weight gets stuck": the section header and the six-driver explorer. */
export function DriversSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={DRIVERS_SECTION.eyebrow}
          title={DRIVERS_SECTION.title}
          intro={DRIVERS_SECTION.intro}
          titleId={TITLE_ID}
          eyebrowClassName="text-orange-800"
          titleClassName="text-umber-900"
          introClassName="text-umber-600"
          className="border-b border-stone-200 pb-6"
        />
        <DriverExplorer />
      </div>
    </section>
  );
}
