import { Accordion } from '@/components/ui/Accordion';

import { COACHING_MODULES, MODULES_SECTION_ID } from '../../content/coaching';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'modules-title';

type Module = (typeof COACHING_MODULES.phases)[number]['modules'][number];

/** An open week: what it's about, the question it answers and the message to take away. */
function ModuleDetail({ module }: { module: Module }) {
  return (
    <div className="flex flex-col gap-3">
      <p className="text-body-md font-semibold text-on-brand">{module.subtitle}</p>
      <p className="text-body-compact text-on-brand">
        <span className="block text-caption font-bold text-primary uppercase">Core question</span>
        {module.question}
      </p>
      <p className="text-body-compact text-on-brand-muted">{module.message}</p>
    </div>
  );
}

/**
 * "Twelve modules. Twelve questions.": the curriculum in its three phases, on navy. Each week
 * opens to its question (newest fixes), one week at a time per phase, with the orange plus every
 * marketing accordion uses.
 */
export function ModulesSection() {
  return (
    <section
      id={MODULES_SECTION_ID}
      aria-labelledby={TITLE_ID}
      className="scroll-mt-6 bg-brand-deep"
    >
      <div className="px-6 py-16 md:px-10 md:py-20 lg:px-page lg:py-30">
        <SectionHeader
          eyebrow={COACHING_MODULES.eyebrow}
          title={COACHING_MODULES.title}
          titleId={TITLE_ID}
          tone="dark"
          className="max-w-180"
        />
        {/* Cards keep their own height, so opening a week grows only its phase. */}
        <ul className="mt-10 grid items-start gap-6 lg:grid-cols-3">
          {COACHING_MODULES.phases.map((phase) => (
            <li key={phase.title} data-reveal className="rounded-2xl bg-brand px-7 pt-7 pb-2">
              <p className="text-caption font-bold text-primary">{phase.weeks}</p>
              <h3 className="mt-3 text-h2 text-on-brand">{phase.title}</h3>
              <Accordion
                mode="single"
                icon="plusMinus"
                headingLevel={4}
                className="mt-3 gap-0"
                classNames={{
                  item: 'border-t border-brand-raised',
                  title: 'min-h-15 py-4 text-body-md text-on-brand',
                  content: 'pb-5',
                  icon: 'text-primary',
                }}
                items={phase.modules.map((module) => ({
                  id: module.week.toLowerCase(),
                  title: (
                    <span className="flex items-center gap-4">
                      <span className="text-caption font-bold text-on-brand-muted">
                        {module.week}
                      </span>{' '}
                      {module.title}
                    </span>
                  ),
                  content: <ModuleDetail module={module} />,
                }))}
              />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
