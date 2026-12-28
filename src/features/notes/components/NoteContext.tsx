'use client';

import Link from 'next/link';
import type { ComponentType, MouseEvent, ReactNode } from 'react';

import {
  CalendarIcon,
  ChevronDownIcon,
  DocumentIcon,
  PlaySquareIcon,
  ReportIcon,
  type IconProps,
} from '@/components/ui/icons';
import { DEFAULT_TIME_ZONE, todayIn, useAvailability } from '@/features/booking';
import { BOOK_CONSULTATION_HREF } from '@/features/checkout';
import { reportHref, useReports } from '@/features/reports';
import { useViewerTimeZone } from '@/hooks/useViewerTimeZone';
import { formatDay, formatDayAndMonth } from '@/lib/dates';

import { noteCount } from '../note-format';
import type { MyNote, NoteGroup } from '../types';

const ROW_CLASSES =
  'flex min-h-17 w-full items-center gap-3 px-4 py-3 text-left hover:bg-action-hover focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus';

type RowProps = {
  icon: ComponentType<IconProps>;
  title: string;
  detail?: string;
  /** A page; without one, `onClick` does something here. */
  href?: string;
  onClick: (event: MouseEvent) => void;
};

function ContextRow({ icon: Icon, title, detail, href, onClick }: RowProps) {
  const content = (
    <>
      <Icon className="size-6 shrink-0 text-heading" />
      <span className="min-w-0 flex-1">
        <span className="block text-body font-semibold text-heading">{title}</span>
        {detail && <span className="block truncate text-caption text-muted">{detail}</span>}
      </span>
      <ChevronDownIcon className="size-4 shrink-0 -rotate-90 text-heading" />
    </>
  );
  return (
    <li>
      {href ? (
        <Link href={href} onClick={onClick} className={ROW_CLASSES}>
          {content}
        </Link>
      ) : (
        <button type="button" onClick={onClick} className={ROW_CLASSES}>
          {content}
        </button>
      )}
    </li>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section aria-label={title} className="mt-6 border-t border-border pt-5">
      <h3 className="text-body-md font-bold text-heading">{title}</h3>
      <ul className="mt-4 divide-y divide-border rounded-lg border border-border">{children}</ul>
    </section>
  );
}

type NoteContextProps = {
  note: MyNote;
  group: NoteGroup;
  /** Runs before leaving for another page, so unsaved text can be asked about. */
  onLeave: (event: MouseEvent, href: string) => void;
  onShowGroup: (group: NoteGroup) => void;
};

/** MN·03 "From this consultation": the summary, the other notes and a follow-up. */
function ConsultationContext({ note, group, onLeave, onShowGroup }: NoteContextProps) {
  const reports = useReports(Boolean(group.reportId));
  const viewerZone = useViewerTimeZone();
  const zone = viewerZone ?? DEFAULT_TIME_ZONE;
  const availability = useAvailability('fit', todayIn(zone), zone);
  const report = reports.data?.find((item) => item.id === group.reportId);
  const others = group.notes.filter((item) => item.id !== note.id);
  const nextFree = availability.data?.nextAvailable;
  const summaryHref = group.reportId && reportHref(group.reportId);

  return (
    <Section title="From this consultation">
      {summaryHref && (
        <ContextRow
          icon={ReportIcon}
          title="Read Dr. Dieter's summary"
          detail={report && `Sent to you on ${formatDayAndMonth(report.publishedAt)}`}
          href={summaryHref}
          onClick={(event) => onLeave(event, summaryHref)}
        />
      )}
      {others.length > 0 && (
        <ContextRow
          icon={DocumentIcon}
          title={`${others.length} more ${noteCount(others.length).split(' ')[1]} from this call`}
          detail={others.map((item) => item.body).join(' · ')}
          onClick={() => onShowGroup(group)}
        />
      )}
      <ContextRow
        icon={CalendarIcon}
        title="Book a follow-up"
        detail={nextFree ? `Next free time: ${formatDay(nextFree)}` : undefined}
        href={BOOK_CONSULTATION_HREF}
        onClick={(event) => onLeave(event, BOOK_CONSULTATION_HREF)}
      />
    </Section>
  );
}

/** What else there is where the note was written. */
export function NoteContext(props: NoteContextProps) {
  const { note, onLeave } = props;
  if (note.source === 'consultations') return <ConsultationContext {...props} />;
  const href = note.moment?.href ?? note.pageHref;
  if (!href) return null;

  const isLesson = note.source === 'courses';
  return (
    <Section title={isLesson ? 'From this lesson' : 'From this class'}>
      <ContextRow
        icon={PlaySquareIcon}
        title={isLesson ? 'Open the lesson' : 'Watch the recording'}
        detail={note.moment ? `Starts at ${note.moment.label}` : note.place}
        href={href}
        onClick={(event) => onLeave(event, href)}
      />
    </Section>
  );
}
