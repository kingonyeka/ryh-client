import { ButtonLink } from '@/components/ui/ButtonLink';

import { CREDIT_DAYS, type OptionView } from '../options';

type SelectionSidebarProps = { option: OptionView; continueHref: string };

/** BK·01/02 "Your selection": the consultation, its price, what happens next, and Continue. */
export function SelectionSidebar({ option, continueHref }: SelectionSidebarProps) {
  const price = option.price;
  const steps = [
    'Pick a time',
    'Add your details',
    price ? `Check the summary and pay ${price.amount}` : 'Check the summary and pay',
  ];

  return (
    <section
      aria-labelledby="selection-title"
      className="rounded-lg border border-border bg-background p-6"
    >
      <p className="text-overline text-muted uppercase">Your selection</p>
      <h2 id="selection-title" className="mt-3 text-h3 text-heading" aria-live="polite">
        {option.title}
      </h2>
      <p className="mt-4 text-body text-muted">{option.minutes} min video call with Dr. Dieter</p>

      {price && (
        <dl className="mt-6 flex flex-col gap-4 border-t border-border pt-6 text-body">
          <div className="flex items-baseline justify-between gap-4">
            <dt className="text-muted">Price</dt>
            <dd className="font-bold text-heading">{price.exact}</dd>
          </div>
          {option.hasCredit && (
            <div className="flex items-baseline justify-between gap-4">
              <dt className="text-muted">If you join the Reset in {CREDIT_DAYS} days</dt>
              <dd className="font-bold whitespace-nowrap text-success-800">{price.amount} off</dd>
            </div>
          )}
        </dl>
      )}

      <div className="mt-6 border-t border-border pt-6">
        <h3 className="text-body font-bold text-heading">What happens next</h3>
        <ol className="mt-4 flex flex-col gap-4">
          {steps.map((step, index) => (
            <li key={step} className="flex items-center gap-3 text-body text-heading">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-slate-100 text-caption font-bold">
                {index + 1}
              </span>
              {step}
            </li>
          ))}
        </ol>
      </div>

      <ButtonLink href={continueHref} isFullWidth className="mt-6">
        {price ? `Continue · ${price.amount}` : 'Continue'}
      </ButtonLink>
    </section>
  );
}
