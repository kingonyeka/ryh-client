import { Accordion } from '@/components/ui/Accordion';

import { COACHING_MODULES, MODULES_SECTION_ID } from '../../content/coaching';
import { SectionHeader } from '../shared/SectionHeader';
import { ModulesGrid } from './ModulesGrid';

const TITLE_ID = 'modules-title';

type Module = (typeof COACHING_MODULES.phases)[number]['modules'][number];

/**
 * An open week: its topic on one line and the question it answers on two, so every week is the
 * same three lines and a card grows by the same amount whichever week opens (user). Long lines
 * end in an ellipsis on screen; screen readers still get the whole text. On phones the text
 * wraps in full, so the narrow column doesn't cut most of it.
 */
function ModuleDetail({ module }: { module: Module }) {
  return (
    <div className="flex flex-col gap-1">
      <p className="text-body font-semibold text-on-brand md:truncate">{module.subtitle}</p>
      <p className="text-body-sm text-on-brand-muted md:line-clamp-2">{module.question}</p>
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
        {/* No room inside the cards: a card grows as its week opens, on its own (user: no empty
            space under the weeks). On desktop the grid keeps room for that, so the section doesn't. */}
        <ModulesGrid className="mt-10 lg:grid-cols-3">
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
                  content: 'pb-4',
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
        </ModulesGrid>
      </div>
    </section>
  );
}
