'use client';

import { useId, useState } from 'react';

import { AccordionPanel } from '@/components/ui/Accordion';
import { CalendarIcon, ChevronDownIcon } from '@/components/ui/icons';
import { cn } from '@/lib/utils';

import type { Booking } from '../schemas';

type BookingSummaryAccordionProps = {
  booking: Booking;
  /** "$149", once the order has loaded. */
  paid?: string;
};

/** 14: the booking, folded; open for when, who, how long and the reference. */
export function BookingSummaryAccordion({ booking, paid }: BookingSummaryAccordionProps) {
  const buttonId = useId();
  const panelId = useId();
  const [isOpen, setIsOpen] = useState(false);
  const { date, time, zone } = booking.local;
  const rows = [
    ['Consultation', `${booking.visitType.shortName} · ${booking.visitType.minutes} min`],
    ['When', `${date} · ${time} ${zone}`],
    ['With', 'Dr. Dieter · video call'],
    ...(booking.reference ? [['Reference', booking.reference]] : []),
    ...(paid ? [['Paid', paid]] : []),
  ];

  return (
    <div className="rounded-lg border border-border text-left">
      <button
        id={buttonId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={panelId}
        onClick={() => setIsOpen((open) => !open)}
        className="flex w-full items-center gap-4 rounded-lg p-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus md:px-6"
      >
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-orange-50 text-primary">
          <CalendarIcon className="size-5" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-body-md font-bold text-heading">Booking summary</span>
          <span className="block text-body-compact text-muted">
            {booking.visitType.shortName} · {date} · {time} {zone}
          </span>
        </span>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-heading">
          <ChevronDownIcon className={cn('size-5 transition-transform', isOpen && 'rotate-180')} />
        </span>
      </button>
      <AccordionPanel id={panelId} labelledBy={buttonId} isOpen={isOpen}>
        <dl className="mx-4 border-t border-border py-3 md:mx-6">
          {rows.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-1 text-body-compact">
              <dt className="text-muted">{label}</dt>
              <dd className="text-right font-semibold text-heading">{value}</dd>
            </div>
          ))}
        </dl>
      </AccordionPanel>
    </div>
  );
}
