import { daysUntil, formatClock, formatDate, formatDay, formatDayAndMonth } from '@/lib/dates';

import type { MyNote, NoteGroup, NoteSource } from './types';

/** "Today", "Yesterday", "18 Nov", or "18 Nov 2025" in another year. */
export function noteDay(iso: string, now: Date) {
  const days = daysUntil(iso, now);
  if (days === 0) return 'Today';
  if (days === -1) return 'Yesterday';
  return new Date(iso).getFullYear() === now.getFullYear()
    ? formatDayAndMonth(iso)
    : formatDate(iso);
}

/** The same inside a sentence: "today", "18 Nov". */
function dayInSentence(iso: string, now: Date) {
  const day = noteDay(iso, now);
  return daysUntil(iso, now) >= -1 ? day.toLowerCase() : day;
}

export const noteCount = (count: number) => `${count} ${count === 1 ? 'note' : 'notes'}`;

const WHEN = {
  before: 'Written before the call',
  during: 'Written during the call',
  after: 'Added after the call',
} as const;

/** The small line under a note: "Written during the call · 19 Nov". */
export function noteDetail(note: MyNote, now: Date) {
  if (note.source === 'personal') return `Added ${dayInSentence(note.createdAt, now)}`;
  if (note.source === 'classes') {
    const kind = note.moment ? 'Class recording' : 'Class note';
    return note.classAt ? `${kind} · ${formatDay(note.classAt)}` : kind;
  }
  const start = note.when ? WHEN[note.when] : note.place;
  return `${start} · ${noteDay(note.createdAt, now)}`;
}

/** The small line under a group's title: "Course · 14 notes · last added today". */
export function groupDetail(group: NoteGroup, now: Date) {
  const count = noteCount(group.notes.length);
  const day = group.startsAt && formatDay(group.startsAt);
  if (group.source === 'consultations' && group.startsAt) {
    return `Consultation · ${day}, ${formatClock(group.startsAt)} · ${count}`;
  }
  if (group.source === 'classes') {
    return ['Coaching class', group.place, day, count].filter(Boolean).join(' · ');
  }
  const newest = group.notes.reduce(
    (latest, note) => (note.createdAt > latest ? note.createdAt : latest),
    '',
  );
  const added = `last added ${dayInSentence(newest, now)}`;
  return [group.source === 'courses' && 'Course', count, added].filter(Boolean).join(' · ');
}

const GROUP_WORDS: Record<NoteSource, [one: string, many: string]> = {
  courses: ['course', 'courses'],
  consultations: ['consultation', 'consultations'],
  classes: ['class', 'classes'],
  personal: ['place', 'places'],
};

/** "course" in "Show 11 more notes from this course". */
export const groupWord = (source: NoteSource) => GROUP_WORDS[source][0];

/** "6 notes from 2 consultations" (MN·02). */
export function tabSummary(groups: readonly NoteGroup[], source: NoteSource) {
  const count = groups.reduce((sum, group) => sum + group.notes.length, 0);
  const [one, many] = GROUP_WORDS[source];
  return `${noteCount(count)} from ${groups.length} ${groups.length === 1 ? one : many}`;
}

/** "Only you can see your notes · Written during the call · Edited 19 Nov, 11:20 AM" (MN·03). */
export function noteHistory(note: MyNote) {
  const at = (iso: string) => `${formatDayAndMonth(iso)}, ${formatClock(iso)}`;
  const isEdited =
    note.updatedAt !== undefined && Date.parse(note.updatedAt) > Date.parse(note.createdAt);
  return [
    'Only you can see your notes',
    note.when && WHEN[note.when],
    isEdited && note.updatedAt ? `Edited ${at(note.updatedAt)}` : `Added ${at(note.createdAt)}`,
  ]
    .filter(Boolean)
    .join(' · ');
}
