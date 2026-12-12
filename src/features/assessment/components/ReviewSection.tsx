'use client';

import Link from 'next/link';

import { AccordionPanel } from '@/components/ui/Accordion';
import { CheckCircleIcon, ChevronDownIcon, MinusIcon, PencilIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import { HEALTHY_BMI_LABEL, REVIEW } from '../content';
import type { ReviewRow, ReviewSection as Section } from '../review';

const EDIT_CLASSES =
  // Above the header button's stretched click area.
  'relative z-10 inline-flex shrink-0 items-center gap-2 rounded-sm text-body-compact font-semibold text-heading hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus';

function Row({ row }: { row: ReviewRow }) {
  const isAnswered = row.status === 'answered';
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1 border-t border-border py-3 @2xl:grid-cols-[13.5rem_minmax(0,1fr)_auto]">
      <dt className="col-span-2 text-body-compact text-muted @2xl:col-span-1">{row.label}</dt>
      <dd className="flex min-w-0 flex-wrap items-center gap-3">
        <span
          className={cn(
            'text-body-md',
            isAnswered ? 'font-semibold text-heading' : 'text-muted italic',
          )}
        >
          {row.value}
        </span>
        {row.chip && (
          <span
            className={cn(
              'inline-flex h-7 items-center rounded-md px-2 text-caption font-semibold',
              row.isChipHealthy
                ? 'bg-success-subtle text-success-strong'
                : 'bg-slate-200 text-heading',
            )}
          >
            {row.chip}
            {row.isChipHealthy && <span className="sr-only">, {HEALTHY_BMI_LABEL}</span>}
          </span>
        )}
      </dd>
      <dd>
        <Link href={row.editHref} className={EDIT_CLASSES}>
          <PencilIcon className="size-4" />
          {REVIEW.edit}
          <span className="sr-only"> {row.label.toLowerCase()}</span>
        </Link>
      </dd>
    </div>
  );
}

type ReviewSectionProps = {
  section: Section;
  isOpen: boolean;
  onToggle: () => void;
  buttonId: string;
  panelId: string;
};

/**
 * One section of P2·09. The heading's button (check, title, summary and chevron) opens it; the
 * Edit link beside it is separate, as a link can't sit inside a button.
 */
export function ReviewSection({
  section,
  isOpen,
  onToggle,
  buttonId,
  panelId,
}: ReviewSectionProps) {
  return (
    <section className="@container rounded-lg border border-border bg-background px-4 @lg:px-6">
      <div className="relative flex items-center gap-4 py-3">
        <h2 className="min-w-0 flex-1">
          <button
            id={buttonId}
            type="button"
            aria-expanded={isOpen}
            aria-controls={panelId}
            onClick={onToggle}
            // The button stretches over the whole header, chevron included.
            className="flex w-full items-center gap-4 rounded-md text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
          >
            <span
              className={cn(
                'flex size-8 shrink-0 items-center justify-center rounded-full',
                section.isComplete ? 'bg-success-50 text-success-500' : 'bg-slate-100 text-muted',
              )}
            >
              {section.isComplete ? (
                <CheckCircleIcon className="size-4" />
              ) : (
                <MinusIcon className="size-4" />
              )}
              <span className="sr-only">
                {section.isComplete ? 'Complete: ' : 'Some questions unanswered: '}
              </span>
            </span>
            <span className="min-w-0">
              <span className="block text-body-lg font-bold text-heading">
                {section.number} · {section.title}
              </span>
              <span className="block text-body-compact text-muted">
                {isOpen ? REVIEW.sectionAnswers(section.answeredCount) : section.summary}
              </span>
            </span>
          </button>
        </h2>
        {!isOpen && (
          <Link href={section.editHref} className={EDIT_CLASSES}>
            {REVIEW.edit}
            <span className="sr-only"> {section.title}</span>
          </Link>
        )}
        <span
          aria-hidden="true"
          className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-heading"
        >
          <ChevronDownIcon
            className={cn(
              'size-5 motion-safe:transition-transform motion-safe:duration-300',
              isOpen && 'rotate-180',
            )}
          />
        </span>
      </div>
      <AccordionPanel id={panelId} labelledBy={buttonId} isOpen={isOpen} className="pb-6">
        <dl>
          {section.rows.map((row) => (
            <Row key={row.id} row={row} />
          ))}
        </dl>
      </AccordionPanel>
    </section>
  );
}
