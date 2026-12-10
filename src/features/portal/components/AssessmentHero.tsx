import { ButtonLink } from '@/components/ui/ButtonLink';
import { cn } from '@/lib/utils';

import { ASSESSMENT_STEPS, PORTAL_ACTIONS } from '../constants';

const TITLE_ID = 'assessment-title';

// Full width with a centred label on mobile (as elsewhere, user), drawn size from 768px.
const CTA_CLASSES = 'w-full md:w-auto md:px-6';

/** D·00 dark hero: the free metabolic assessment and its three steps. */
export function AssessmentHero() {
  return (
    <section
      aria-labelledby={TITLE_ID}
      className="mt-6 flex flex-col gap-8 rounded-lg bg-brand-deep p-6 md:p-10 lg:flex-row lg:items-center lg:justify-between"
    >
      {/* 624px rather than the drawn ~592px: the font sets text ~2.5% wider than Figma. */}
      <div className="lg:max-w-156">
        <p className="inline-flex rounded-md bg-warning-subtle p-2 text-caption text-warning-strong">
          Free · 2 minutes
        </p>
        <h2 id={TITLE_ID} className="mt-5 text-h3 font-bold text-on-brand md:text-h2">
          Start with your free metabolic assessment
        </h2>
        <p className="mt-5 text-body-lg text-on-brand-muted">
          Answer 12 quick questions about your weight, energy and eating. You&apos;ll see your
          metabolic profile and whether a consultation or a course suits you best.
        </p>
        <ButtonLink href={PORTAL_ACTIONS.assessment} size="md" className={cn('mt-3', CTA_CLASSES)}>
          Take the free assessment
        </ButtonLink>
      </div>
      <ol aria-label="How the assessment works" className="flex flex-col gap-3 lg:w-105">
        {ASSESSMENT_STEPS.map((step) => (
          <li
            key={step.number}
            className="flex min-h-17 items-center gap-3 rounded-lg bg-brand px-4 py-3"
          >
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-label font-bold text-on-primary"
            >
              {step.number}
            </span>
            <span>
              <span className="block text-body font-bold text-on-brand">{step.title}</span>
              <span className="block text-body-sm text-on-brand-muted">{step.description}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
