import { ButtonLink } from '@/components/ui/ButtonLink';
import { ChartSquareIcon, CheckCircleIcon, ClockIcon } from '@/components/ui/icons';
import { PriceText } from '@/features/checkout';
import { cn } from '@/lib/utils';

import { bookConsultationHref } from '../../constants';
import { CONSULTATIONS_SECTION, type Consultation } from '../../content/consultations';

// The Fit Consultation is drawn light (the place to start); the Strategy Session navy. Each card
// is ruled into segments: header, title and price, description, checks, then a tinted footer.
const TONES = {
  fit: {
    card: 'border-border bg-background shadow-raised',
    rule: 'border-border',
    tile: 'bg-orange-50 text-primary',
    badge: 'bg-orange-50 text-orange-800',
    strong: 'text-navy-800',
    soft: 'text-muted',
    check: 'text-success-800',
    footer: 'bg-surface',
    Icon: ClockIcon,
  },
  strategy: {
    card: 'border-navy-900 bg-navy-900 shadow-raised',
    rule: 'border-on-brand/15',
    tile: 'bg-primary text-on-primary',
    badge: 'bg-primary text-on-primary',
    strong: 'text-on-brand',
    soft: 'text-on-brand',
    check: 'text-orange-50',
    footer: 'bg-navy-800',
    Icon: ChartSquareIcon,
  },
} as const;

/** One consultation: what it is, its price, what's included and (soon) a way to book it. */
export function ConsultationCard({ consultation }: { consultation: Consultation }) {
  const tone = TONES[consultation.id];
  const segment = cn('border-b px-6', tone.rule);

  return (
    <article className={cn('flex h-full flex-col overflow-hidden rounded-2xl border', tone.card)}>
      <div className={cn('flex items-center justify-between gap-4 py-6', segment)}>
        <span className={cn('flex size-10 items-center justify-center rounded-lg', tone.tile)}>
          <tone.Icon className="size-5" />
        </span>
        <span
          className={cn(
            'flex h-9 items-center rounded-full px-3 text-caption font-medium uppercase',
            tone.badge,
          )}
        >
          {consultation.badge}
        </span>
      </div>

      <div className={cn('pt-7 pb-8', segment)}>
        <h3 className={cn('text-h3', tone.strong)}>{consultation.title}</h3>
        <p className={cn('mt-4 flex flex-wrap items-baseline gap-x-2', tone.strong)}>
          <span className="text-display">
            <PriceText text={`{${consultation.id}}`} />
          </span>
          <span className={cn('text-body-compact', tone.soft)}>
            {CONSULTATIONS_SECTION.priceNote}
          </span>
        </p>
      </div>

      <p className={cn('py-7 text-body-md lg:min-h-32', segment, tone.soft)}>
        {consultation.description}
      </p>

      <ul className={cn('flex flex-1 flex-col gap-4 px-6 py-6 text-body-compact', tone.strong)}>
        {consultation.includes.map((item) => (
          <li key={item} className="flex items-start gap-3">
            <CheckCircleIcon className={cn('size-6 shrink-0', tone.check)} />
            <span className="py-0.5">
              <PriceText text={item} />
            </span>
          </li>
        ))}
      </ul>

      <div className={cn('px-6 pt-6 pb-5', tone.footer)}>
        <ButtonLink
          href={bookConsultationHref(consultation.id)}
          size="md"
          className="h-14 w-full text-label"
        >
          {consultation.action}
        </ButtonLink>
        <p className={cn('mt-4 text-caption', tone.soft)}>{consultation.note}</p>
      </div>
    </article>
  );
}
