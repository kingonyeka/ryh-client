import type { ReactNode } from 'react';

import doctorPhoto from '@/assets/marketing/about/dr-dieter.jpg';
import { Badge } from '@/components/ui/Badge';
import { ContentImage } from '@/components/ui/ContentImage';
import { ShieldIcon } from '@/components/ui/icons';
import type { Measurement } from '@/features/assessment';
import { formatDayWithYear, formatTime } from '@/lib/dates';
import { cn } from '@/lib/utils';

import { PLAN_AREAS } from '../plan-areas';
import type { Report } from '../schemas';

export const CARD_CLASSES = 'rounded-lg border border-border bg-background p-5 md:p-7';
export const DISCLAIMER =
  'Reports can be prepared with AI-assisted notes from your session. Dr. Dieter reviews, edits and approves every one. It is not a diagnosis or a prescription.';

/** "Fri 27 Nov 2026, 9:14 AM ET" */
export const signedAt = (iso: string) => `${formatDayWithYear(iso)}, ${formatTime(iso)}`;

export function DoctorPhoto({ className }: { className?: string }) {
  return (
    <ContentImage
      src={doctorPhoto}
      alt=""
      sizes="56px"
      className={cn('shrink-0 rounded-full object-cover object-top', className)}
    />
  );
}

/** The green band: who approved the report, and when. */
export function ApprovedBand({ report }: { report: Report }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg bg-success-subtle p-5 md:flex-row md:items-center">
      <div className="flex min-w-0 flex-1 items-center gap-4">
        <DoctorPhoto className="size-14" />
        <div className="min-w-0">
          <p className="flex gap-2 text-body-md font-semibold text-heading">
            <ShieldIcon className="mt-0.5 text-success-strong" />
            Reviewed &amp; approved by {report.clinician}
          </p>
          <p className="text-caption text-foreground">
            Lead Physician, Metabolic Health · Signed {signedAt(report.publishedAt)}
          </p>
        </div>
      </div>
      <p className="hidden text-right md:block">
        <span className="block text-h3 text-heading">{report.clinician}</span>
        <span className="text-caption text-muted">Digital sign-off</span>
      </p>
    </div>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-overline text-muted uppercase">{children}</p>;
}

/** "1 Title / detail … Nutrition": Dr. Dieter's plan as numbered rows. */
export function PlanRows({ plan }: { plan: Report['content']['plan'] }) {
  return (
    <ol className="divide-y divide-border">
      {plan.map(({ area, title, detail }, index) => {
        const chip = PLAN_AREAS[area];
        return (
          <li key={`${title}-${index}`} className="flex gap-4 py-4">
            <span
              aria-hidden="true"
              className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-50 text-label text-orange-700"
            >
              {index + 1}
            </span>
            <div className="flex min-w-0 flex-1 flex-col items-start gap-2 md:flex-row md:justify-between md:gap-4 print:flex-row print:justify-between">
              <div className="min-w-0">
                <h3 className="text-body-md font-semibold text-heading">{title}</h3>
                {detail && <p className="text-body-compact text-muted">{detail}</p>}
              </div>
              {chip && (
                <Badge tone={chip.tone} className="rounded-full px-2.5 py-1 font-semibold">
                  {chip.label}
                </Badge>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

export function Findings({ findings }: { findings: Report['content']['whatWeFound'] }) {
  return (
    <ul className="grid gap-3 md:grid-cols-2">
      {findings.map(({ title, detail }, index) => (
        <li key={`${title}-${index}`} className="rounded-md bg-surface px-4 py-3">
          <h3 className="text-body-md font-semibold text-heading">{title}</h3>
          {detail && <p className="text-body-compact text-muted">{detail}</p>}
        </li>
      ))}
    </ul>
  );
}

export function Steps({ steps }: { steps: readonly string[] }) {
  return (
    <ul className="flex flex-col gap-3">
      {steps.map((step, index) => (
        <li key={`${step}-${index}`} className="flex gap-3 text-body-md text-foreground">
          <span aria-hidden="true" className="mt-2.25 size-1.5 shrink-0 rounded-full bg-primary" />
          {step}
        </li>
      ))}
    </ul>
  );
}

export function Measurements({ rows }: { rows: readonly Measurement[] }) {
  return (
    <dl className="divide-y divide-border">
      {rows.map(({ label, value, note }) => (
        <div
          key={label}
          className="grid grid-cols-[8rem_minmax(0,1fr)] items-baseline gap-x-4 py-2.5 md:grid-cols-[9rem_minmax(0,1fr)_auto]"
        >
          <dt className="text-body-compact text-muted">{label}</dt>
          <dd className="text-body-md font-semibold text-heading">{value}</dd>
          {note && <dd className="col-start-2 text-caption text-muted md:col-start-3">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

/** Paragraphs as Dr. Dieter wrote them. */
export function Prose({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn('text-body-md whitespace-pre-line text-foreground', className)}>{text}</p>
  );
}
