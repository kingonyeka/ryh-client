import { formatDate } from '@/lib/dates';

import { groupDetail, noteCount } from './note-format';
import type { NoteGroup } from './types';

export const NOTES_FILENAME = 'my-notes.txt';

/** "Download all": every note as plain text, grouped as on the page. */
export function notesText(
  groups: readonly NoteGroup[],
  { now, isPartial }: { now: Date; isPartial: boolean },
) {
  const total = groups.reduce((sum, group) => sum + group.notes.length, 0);
  const sections = groups.map((group) =>
    [
      group.title,
      groupDetail(group, now),
      ...group.notes.map((note) => {
        const about = [
          note.source === 'courses' && note.place,
          note.moment && `at ${note.moment.label}`,
          formatDate(note.createdAt),
        ];
        return `\n- ${note.body.replaceAll('\n', '\n  ')}\n  (${about.filter(Boolean).join(' · ')})`;
      }),
    ].join('\n'),
  );
  return [
    `My notes\n${noteCount(total)} · saved ${formatDate(now.toISOString())}`,
    ...(isPartial ? ["Some of your notes didn't load, so this file isn't complete."] : []),
    ...sections,
  ]
    .join('\n\n\n')
    .concat('\n');
}
