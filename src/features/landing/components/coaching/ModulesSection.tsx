import { COACHING_MODULES, MODULES_SECTION_ID } from '../../content/coaching';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'modules-title';

/** "Twelve modules. One question each.": the curriculum in its three phases, on navy. */
export function ModulesSection() {
  return (
    <section
      id={MODULES_SECTION_ID}
      aria-labelledby={TITLE_ID}
      className="scroll-mt-6 bg-brand-deep"
    >
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-30 3xl:max-w-400">
        <SectionHeader
          eyebrow={COACHING_MODULES.eyebrow}
          title={COACHING_MODULES.title}
          titleId={TITLE_ID}
          tone="dark"
          className="max-w-180"
        />
        <ul className="mt-10 grid gap-6 lg:grid-cols-3">
          {COACHING_MODULES.phases.map((phase) => (
            <li key={phase.title} data-reveal className="rounded-2xl bg-brand px-7 pt-7 pb-5">
              <p className="text-caption font-bold text-primary">{phase.weeks}</p>
              <h3 className="mt-3 text-h2 text-on-brand">{phase.title}</h3>
              <ol className="mt-3">
                {phase.modules.map((module) => (
                  <li
                    key={module.week}
                    className="flex h-15 items-center gap-4 border-t border-brand-raised"
                  >
                    <span className="text-caption font-bold text-on-brand-muted">
                      {module.week}
                    </span>
                    <span className="text-body-md text-on-brand">{module.title}</span>
                  </li>
                ))}
              </ol>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
