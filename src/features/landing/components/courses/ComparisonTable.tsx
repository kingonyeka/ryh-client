import { ButtonLink } from '@/components/ui/ButtonLink';
import { CheckIcon } from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';

import { CTA_ROUTES } from '../../constants';
import { COMPARISON } from '../../content/courses';
import type { ComparisonValue } from '../../types';
import { SectionHeader } from '../shared/SectionHeader';

const TITLE_ID = 'comparison-title';

function Cell({ value }: { value: ComparisonValue }) {
  if (typeof value === 'string') return <PriceText text={value} />;
  if (value.kind === 'none') {
    return (
      <>
        <span aria-hidden="true" className="text-subtle">
          —
        </span>
        <span className="sr-only">Not included</span>
      </>
    );
  }
  return (
    <span className="flex items-center gap-1 text-success-strong">
      <CheckIcon className="size-5" />
      <span className="sr-only">Included</span>
      {value.note}
    </span>
  );
}

/** "Course or coaching?": what each one gives you, side by side. */
export function ComparisonSection() {
  return (
    <section aria-labelledby={TITLE_ID} className="bg-background">
      <div className="mx-auto max-w-360 px-6 py-16 md:px-10 md:py-20 lg:px-20 lg:py-24 3xl:max-w-400">
        <SectionHeader
          eyebrow={COMPARISON.eyebrow}
          title={COMPARISON.title}
          intro={COMPARISON.intro}
          titleId={TITLE_ID}
          className="max-w-188"
        />
        <div data-reveal className="relative mt-10 overflow-x-auto rounded-xl border border-border">
          <table className="w-full min-w-160 table-fixed text-left text-body-md">
            <thead className="bg-brand-deep text-on-brand">
              <tr className="h-14">
                <th scope="col" className="px-6">
                  <span className="sr-only">What you get</span>
                </th>
                {COMPARISON.columns.map((column) => (
                  <th key={column} scope="col" className="px-6 font-semibold">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="text-action-text">
              {COMPARISON.rows.map((row) => (
                <tr key={row.label} className="h-14 odd:bg-background even:bg-surface">
                  <th scope="row" className="px-6 font-normal">
                    {row.label}
                  </th>
                  {row.values.map((value, index) => (
                    <td key={COMPARISON.columns[index]} className="px-6">
                      <Cell value={value} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div data-reveal className="mt-10 flex flex-wrap items-center gap-2">
          <ButtonLink href={CTA_ROUTES.assessment} size="md" className="h-14 text-label">
            {COMPARISON.assessmentCta}
          </ButtonLink>
          <p className="text-body-compact text-muted">{COMPARISON.assessmentNote}</p>
        </div>
      </div>
    </section>
  );
}
