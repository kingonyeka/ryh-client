import {
  CONSULTATIONS,
  CONSULTATIONS_SECTION,
  CONSULTATIONS_SECTION_ID,
} from '../../content/consultations';
import { SectionHeader } from '../shared/SectionHeader';

import { ConsultationCard } from './ConsultationCard';

const TITLE_ID = 'consultations-title';

/** A1 "Start with a doctor who listens.": the 30-minute and 75-minute consultations. */
export function ConsultationsSection() {
  return (
    <section id={CONSULTATIONS_SECTION_ID} aria-labelledby={TITLE_ID} className="bg-surface">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={CONSULTATIONS_SECTION.eyebrow}
          title={CONSULTATIONS_SECTION.title}
          intro={CONSULTATIONS_SECTION.intro}
          titleId={TITLE_ID}
          titleClassName="text-navy-800"
          introClassName="max-w-none"
          className="border-b border-border pb-6"
        />
        <ul className="mt-8 grid gap-6 md:grid-cols-2 lg:gap-8">
          {CONSULTATIONS.map((consultation) => (
            <li key={consultation.id} data-reveal>
              <ConsultationCard consultation={consultation} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
