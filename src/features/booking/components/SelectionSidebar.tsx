import { ButtonLink } from '@/components/ui/ButtonLink';
import { ShieldIcon } from '@/components/ui/icons';

import type { OptionView } from '../options';

type SelectionSidebarProps = { option: OptionView; continueHref: string };

/** S1: what's selected, its price, what happens next, and Continue. */
export function SelectionSidebar({ option, continueHref }: SelectionSidebarProps) {
  const { selection } = option;

  return (
    <section
      aria-labelledby="selection-title"
      className="rounded-lg border border-border bg-background p-6"
    >
      <p className="text-overline text-muted uppercase">Your selection</p>
      <h2 id="selection-title" className="mt-1 text-subheading text-heading" aria-live="polite">
        {option.title}
      </h2>
      <p className="mt-1 text-body-compact text-muted">{selection.summary}</p>

      {selection.lines.length > 0 && (
        <dl className="mt-5 flex flex-col gap-3 border-t border-border pt-5">
          {selection.lines.map((line) => (
            <div key={line.label} className="flex items-baseline justify-between gap-4">
              <dt className="text-body-compact text-muted">{line.label}</dt>
              <dd className="text-body-compact font-bold text-heading">{line.value}</dd>
            </div>
          ))}
        </dl>
      )}

      <div className="mt-5 border-t border-border pt-5">
        <h3 className="text-body-compact font-bold text-heading">What happens next</h3>
        <ol className="mt-3 flex flex-col gap-3">
          {selection.nextSteps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-body-compact text-heading">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-caption font-bold">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <ButtonLink href={continueHref} size="md" isFullWidth className="mt-6">
        Continue
      </ButtonLink>
      {selection.footnote && (
        <p className="mt-4 flex items-center justify-center gap-2 text-caption text-muted">
          <ShieldIcon className="size-4 text-success-500" />
          {selection.footnote}
        </p>
      )}
    </section>
  );
}
