import { Button } from '@/components/ui/Button';
import { ButtonLink } from '@/components/ui/ButtonLink';
import { UsersIcon } from '@/components/ui/icons';

import { nextStepText, type NextStep } from '../next-step';

type NextStepBandProps = { step: NextStep; onAsk: () => void };

/** RP·04 foot: what Dr. Dieter recommends next. */
export function NextStepBand({ step, onAsk }: NextStepBandProps) {
  return (
    <section
      aria-labelledby="next-step-title"
      className="flex flex-col gap-5 rounded-lg border border-orange-100 bg-orange-50 p-5 md:p-7 lg:flex-row lg:items-center lg:gap-6"
    >
      <span
        aria-hidden="true"
        className="hidden size-14 shrink-0 items-center justify-center rounded-lg bg-background text-orange-700 md:flex"
      >
        <UsersIcon className="size-6" />
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-overline text-orange-700 uppercase">Dr. Dieter recommends</p>
        <h2 id="next-step-title" className="mt-1 text-subheading text-heading">
          {step.offer}
        </h2>
        <p className="mt-1 text-body-compact text-foreground">{nextStepText(step)}</p>
      </div>
      <div className="flex flex-col gap-3 whitespace-nowrap md:flex-row">
        <Button variant="secondary" size="md" onClick={onAsk}>
          Ask a question
        </Button>
        <ButtonLink href={step.href} size="md">
          {step.action}
        </ButtonLink>
      </div>
    </section>
  );
}
