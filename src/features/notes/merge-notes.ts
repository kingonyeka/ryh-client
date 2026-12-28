import { replayHref } from '@/features/coaching';
import { clock, courseHref, lessonHref, type Note as CourseNote } from '@/features/learning';
import { reportHref } from '@/features/reports';
import { hrefAt } from '@/lib/video-start';

import type { ClassNotes, MyNotes } from './schemas';
import type { MyNote, NoteGroup, NoteOrder, NoteSource } from './types';

// The API keeps notes in three places, so the page puts them together (and searches and sorts
// them) itself.

const CLASS_TITLE = '12-Week Metabolic Reset · Live class';
const PERSONAL_GROUP = 'personal';
const HOME_NOTES = 3;

export const consultationGroupId = (bookingId: string) => `consultation-${bookingId}`;
export const classGroupId = (sessionId: string) => `class-${sessionId}`;

/** "Week 6: Sleep and stress"; the welcome call (week 0) has only its title. */
export const classPlace = (session: { week: number; title: string }) =>
  session.week === 0 ? session.title : `Week ${session.week}: ${session.title}`;

function courseGroup(slug: string, title: string, notes: readonly CourseNote[]): NoteGroup {
  const id = `course-${slug}`;
  return {
    id,
    source: 'courses',
    title,
    link: { label: 'Open course', href: courseHref(slug) },
    notes: notes.map((note) => {
      const href = lessonHref(slug, note.lessonId);
      const seconds = note.atSeconds ?? undefined;
      return {
        id: note.id,
        source: 'courses',
        groupId: id,
        body: note.body,
        createdAt: note.createdAt,
        place: note.lessonTitle ?? 'Lesson',
        slug,
        pageHref: href,
        ...(seconds !== undefined && {
          moment: { label: note.at ?? clock(seconds), seconds, href: hrefAt(href, seconds) },
        }),
      };
    }),
  };
}

function consultationGroup(visit: MyNotes['consultations'][number]): NoteGroup {
  const id = consultationGroupId(visit.bookingId);
  const whenOf = (note: MyNotes['personal'][number]) => {
    if (note.when === 'after_call') return 'after';
    // The API says "during" for anything before the call ends.
    return Date.parse(note.createdAt) < Date.parse(visit.startsAt) ? 'before' : 'during';
  };
  return {
    id,
    source: 'consultations',
    title: visit.title,
    startsAt: visit.startsAt,
    minutes: visit.minutes,
    ...(visit.reportId && {
      reportId: visit.reportId,
      link: { label: 'Read summary', href: reportHref(visit.reportId) },
    }),
    notes: visit.notes.map((note) => ({
      id: note.id,
      source: 'consultations',
      groupId: id,
      body: note.body,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      place: visit.title,
      when: whenOf(note),
    })),
  };
}

function classGroup(session: ClassNotes['classes'][number]): NoteGroup {
  const id = classGroupId(session.sessionId);
  const place = classPlace(session);
  const href = session.replayReady ? replayHref(session.sessionId) : undefined;
  return {
    id,
    source: 'classes',
    title: CLASS_TITLE,
    place,
    startsAt: session.startsAt,
    ...(href && { link: { label: 'Watch recording', href } }),
    notes: session.notes.map((note) => ({
      id: note.id,
      source: 'classes',
      groupId: id,
      body: note.body,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      place,
      classAt: session.startsAt,
      ...(href && { pageHref: href }),
      // Without a recording there's no moment to go to yet.
      ...(href &&
        note.at !== null && {
          moment: {
            label: note.atLabel ?? clock(note.at),
            seconds: note.at,
            href: hrefAt(href, note.at),
          },
        }),
    })),
  };
}

function personalGroup(notes: MyNotes['personal']): NoteGroup {
  return {
    id: PERSONAL_GROUP,
    source: 'personal',
    title: 'Just for me',
    notes: notes.map((note) => ({
      id: note.id,
      source: 'personal',
      groupId: PERSONAL_GROUP,
      body: note.body,
      createdAt: note.createdAt,
      updatedAt: note.updatedAt,
      place: 'Just for me',
    })),
  };
}

type Sources = {
  mine: MyNotes | undefined;
  classes: ClassNotes | undefined;
  courses: readonly { slug: string; title: string; notes: readonly CourseNote[] | undefined }[];
};

/** Everything that loaded, one group per course, consultation and class, newest first. */
export function mergeNotes({ mine, classes, courses }: Sources): NoteGroup[] {
  const groups = [
    ...courses.map(({ slug, title, notes }) => courseGroup(slug, title, notes ?? [])),
    ...(mine?.consultations ?? []).map(consultationGroup),
    ...(classes?.classes ?? []).map(classGroup),
    personalGroup(mine?.personal ?? []),
  ];
  return sortGroups(
    groups.filter((group) => group.notes.length > 0),
    'newest',
  );
}

/** Notes in order, and the groups by their first note in that order. */
function sortGroups(groups: readonly NoteGroup[], order: NoteOrder): NoteGroup[] {
  const direction = order === 'newest' ? -1 : 1;
  const byTime = (a: MyNote | undefined, b: MyNote | undefined) =>
    direction * (Date.parse(a?.createdAt ?? '') - Date.parse(b?.createdAt ?? ''));
  return groups
    .map((group) => ({ ...group, notes: [...group.notes].sort(byTime) }))
    .sort((a, b) => byTime(a.notes[0], b.notes[0]));
}

const NO_COUNTS: Record<NoteSource, number> = {
  courses: 0,
  consultations: 0,
  classes: 0,
  personal: 0,
};

export function countNotes(groups: readonly NoteGroup[]) {
  const counts = { ...NO_COUNTS };
  for (const group of groups) counts[group.source] += group.notes.length;
  return { ...counts, all: Object.values(counts).reduce((sum, count) => sum + count, 0) };
}

export type NoteCounts = ReturnType<typeof countNotes>;

type View = { source?: NoteSource; search?: string; order?: NoteOrder };

/** The tab, the search (the note, or the name of what it's about) and the order. */
export function viewNotes(
  groups: readonly NoteGroup[],
  { source, search = '', order = 'newest' }: View,
) {
  const query = search.trim().toLowerCase();
  const has = (text: string | undefined) => Boolean(text?.toLowerCase().includes(query));
  const shown = groups
    .filter((group) => !source || group.source === source)
    .map((group) =>
      !query || has(group.title) || has(group.place)
        ? group
        : { ...group, notes: group.notes.filter((note) => has(note.body) || has(note.place)) },
    )
    .filter((group) => group.notes.length > 0);
  return sortGroups(shown, order);
}

export function findNote(groups: readonly NoteGroup[], id: string | null) {
  for (const group of groups) {
    const note = group.notes.find((item) => item.id === id);
    if (note) return { note, group };
  }
  return undefined;
}

/** Home's three: the newest from each group (MN·06), then the next newest. */
export function homeNotes(groups: readonly NoteGroup[]) {
  const firsts = groups.flatMap((group) => group.notes.slice(0, 1));
  const rest = groups
    .flatMap((group) => group.notes.slice(1))
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  return [...firsts, ...rest].slice(0, HOME_NOTES);
}
