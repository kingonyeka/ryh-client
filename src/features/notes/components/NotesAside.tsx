'use client';

import { Button } from '@/components/ui/Button';
import { ClockIcon } from '@/components/ui/icons';
import { useBookings, visitStatus } from '@/features/consultations';
import { formatDay, formatTime } from '@/lib/dates';

import type { NoteCounts } from '../merge-notes';
import { SOURCE_STYLES } from '../note-style';
import type { NoteGroup, NoteSource } from '../types';
import { SourceTile } from './SourceTile';

const SOURCES: readonly NoteSource[] = ['courses', 'consultations', 'classes', 'personal'];

type NotesAsideProps = {
  groups: readonly NoteGroup[];
  counts: NoteCounts;
  now: Date;
  onShowGroup: (group: NoteGroup) => void;
};

/** MN·04's third card: a consultation is booked, and there are notes from an earlier one. */
function NextConsultation({ groups, now, onShowGroup }: Omit<NotesAsideProps, 'counts'>) {
  const bookings = useBookings();
  const next = bookings.data?.upcoming.find((item) => visitStatus(item, now) === 'upcoming');
  const last = groups
    .filter(({ source, startsAt }) => source === 'consultations' && startsAt)
    .filter(({ startsAt }) => Date.parse(startsAt ?? '') <= now.getTime())
    .sort((a, b) => Date.parse(b.startsAt ?? '') - Date.parse(a.startsAt ?? ''))[0];
  if (!next || !last) return null;

  return (
    <section
      aria-labelledby="next-consultation-title"
      className="rounded-lg border border-border bg-background p-5"
    >
      <p className="text-eyebrow font-bold tracking-wide text-accent uppercase">
        Next consultation
      </p>
      <h2 id="next-consultation-title" className="mt-2 text-body-md font-bold text-heading">
        {formatDay(next.startsAt)} · {formatTime(next.startsAt)}
      </h2>
      <p className="mt-1 text-caption text-muted">
        Look over your notes from last time before the call. You can write new ones during it.
      </p>
      <Button
        variant="secondary"
        size="sm"
        onClick={() => onShowGroup(last)}
        className="mt-3 w-full md:w-46"
      >
        Review last notes
      </Button>
    </section>
  );
}

/** The side column: how many notes come from where, and what the times do. */
export function NotesAside({ groups, counts, now, onShowGroup }: NotesAsideProps) {
  return (
    <aside aria-label="About your notes" className="flex flex-col gap-4">
      <section
        aria-labelledby="note-sources-title"
        className="rounded-lg border border-border bg-background p-5"
      >
        <h2 id="note-sources-title" className="text-body-md font-bold text-heading">
          Where your notes come from
        </h2>
        <ul className="mt-1">
          {SOURCES.filter((source) => source !== 'personal' || counts.personal > 0).map(
            (source) => (
              <li
                key={source}
                className="flex h-13 items-center gap-3 text-body-compact text-foreground last:-mb-1"
              >
                <SourceTile source={source} className="size-7" />
                <span className="flex-1">{SOURCE_STYLES[source].label}</span>
                <span className="font-semibold">{counts[source]}</span>
              </li>
            ),
          )}
        </ul>
      </section>
      <section
        aria-labelledby="exact-moment-title"
        className="rounded-lg bg-brand-deep p-5 text-on-brand"
      >
        <span
          aria-hidden="true"
          className="flex size-8 items-center justify-center rounded-md bg-on-brand/10"
        >
          <ClockIcon className="size-5" />
        </span>
        <h2 id="exact-moment-title" className="mt-2 text-body-md font-bold">
          Go back to the exact moment
        </h2>
        <p className="mt-1 text-caption text-on-brand-muted">
          Lesson and class notes save the time in the video. Click the time on a note and the video
          opens right there.
        </p>
      </section>
      <NextConsultation groups={groups} now={now} onShowGroup={onShowGroup} />
    </aside>
  );
}
