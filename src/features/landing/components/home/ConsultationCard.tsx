import { ComingSoonButton } from '@/components/ui/ComingSoonButton';
import { ChartSquareIcon, CheckCircleIcon, ClockIcon } from '@/components/ui/icons';
import { formatMoney } from '@/lib/format-money';
import { cn } from '@/lib/utils';

import { CONSULTATIONS_SECTION, type Consultation } from '../../content/consultations';

// The Fit Consultation is drawn light (the place to start); the Strategy Session navy.
const TONES = {
  fit: {
    card: 'border-border bg-background',
    tile: 'bg-orange-50 text-primary',
    badge: 'bg-orange-50 text-orange-700',
    strong: 'text-navy-900',
    soft: 'text-muted',
    check: 'text-success-800',
    Icon: ClockIcon,
  },
  strategy: {
    card: 'border-navy-900 bg-navy-900',
    tile: 'bg-primary text-on-primary',
    badge: 'bg-primary text-on-primary',
    strong: 'text-on-brand',
    soft: 'text-on-brand',
    check: 'text-orange-50',
    Icon: ChartSquareIcon,
  },
} as const;

/** One consultation: what it is, its price, what's included and (soon) a way to book it. */
export function ConsultationCard({ consultation }: { consultation: Consultation }) {
  const tone = TONES[consultation.id];

  return (
    <article
      className={cn(
        'flex h-full flex-col rounded-2xl border px-6 pt-10 pb-8 md:px-10 md:pt-16 md:pb-10',
        tone.card,
      )}
    >
      <div className="flex items-center justify-between gap-4">
        <span className={cn('flex size-13 items-center justify-center rounded-lg', tone.tile)}>
          <tone.Icon className="size-6" />
        </span>
        <span
          className={cn(
            'flex h-7 items-center rounded-sm px-3 text-eyebrow font-bold uppercase',
            tone.badge,
          )}
        >
          {consultation.badge}
        </span>
      </div>
      <h3 className={cn('mt-10 text-h3 md:mt-12 md:text-h2', tone.strong)}>{consultation.title}</h3>
      <p className={cn('mt-3 flex flex-wrap items-baseline gap-x-1', tone.strong)}>
        <span className="text-h1">
          {formatMoney(consultation.priceCents, 'USD', { isTrimmingWholeAmounts: true })}
        </span>
        <span className={cn('text-body-compact', tone.soft)}>
          {CONSULTATIONS_SECTION.priceNote}
        </span>
      </p>
      <p className={cn('mt-8 text-body-md', tone.soft)}>{consultation.description}</p>
      <ul className={cn('mt-6 flex flex-col gap-2 text-body-compact', tone.strong)}>
        {consultation.includes.map((item) => (
          <li key={item} className="flex items-start gap-2">
            <CheckCircleIcon className={cn('size-6', tone.check)} />
            <span className="py-0.5">{item}</span>
          </li>
        ))}
      </ul>
      <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3 pt-12 md:pt-17">
        <ComingSoonButton className="h-14 px-8 text-label">{consultation.action}</ComingSoonButton>
        <p className={cn('text-caption', tone.soft)}>{consultation.note}</p>
      </div>
    </article>
  );
}
