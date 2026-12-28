import { countNotes, findNote, homeNotes, mergeNotes, viewNotes } from './merge-notes';
import { groupDetail, noteDay, noteDetail, noteHistory, tabSummary } from './note-format';
import { notesText } from './notes-text';
import { NOTES_COURSE, notesStore, type NotesStore } from './test-data';

/** Monday, mid-morning in whatever zone the tests run. */
const NOW = new Date(2026, 10, 23, 9, 0);

function merge(change: (store: NotesStore) => void = () => {}) {
  const store = notesStore(NOW);
  change(store);
  return mergeNotes({
    mine: store.mine,
    classes: store.classes,
    courses: [
      { slug: NOTES_COURSE, title: 'Complete Metabolic Reset Course', notes: store.course },
      { slug: 'other', title: 'Another course', notes: undefined },
    ],
  });
}

const ids = (groups: ReturnType<typeof merge>) =>
  groups.map((group) => group.notes.map((note) => note.id));

describe('mergeNotes', () => {
  it('puts the three sources in one list, newest first, without empty groups', () => {
    const groups = merge();

    expect(ids(groups)).toEqual([
      ['c-1', 'c-2', 'c-3', 'c-4', 'c-5'],
      ['v-3', 'v-2', 'v-1'],
      ['k-1', 'k-2'],
    ]);
    expect(countNotes(groups)).toEqual({
      courses: 5,
      consultations: 3,
      classes: 2,
      personal: 0,
      all: 10,
    });
  });

  it('links each timed note to its moment, and nothing without a time or a recording', () => {
    const groups = merge();
    const moment = (id: string) => findNote(groups, id)?.note.moment;

    expect(moment('c-1')).toEqual({
      label: '0:42',
      seconds: 42,
      href: `/learn/${NOTES_COURSE}/lessons/lesson-62?t=42`,
    });
    expect(moment('k-1')).toEqual({
      label: '34:10',
      seconds: 2050,
      href: '/learn/coaching/replays/ses-6?t=2050',
    });
    expect(moment('c-4')).toBeUndefined();
    expect(moment('k-2')).toBeUndefined();

    const waiting = merge((store) => {
      const [session] = store.classes.classes;
      if (session) session.replayReady = false;
    });
    expect(findNote(waiting, 'k-1')?.note.moment).toBeUndefined();
    expect(findNote(waiting, 'k-1')?.group.link).toBeUndefined();
  });

  it('offers the summary only once there is a report', () => {
    expect(findNote(merge(), 'v-1')?.group.link?.href).toBe('/reports/rep-1');
    const unsent = merge((store) => {
      const [visit] = store.mine.consultations;
      if (visit) visit.reportId = null;
    });
    expect(findNote(unsent, 'v-1')?.group.link).toBeUndefined();
  });

  it('fills in missing times and names', () => {
    const groups = merge((store) => {
      const [first] = store.course;
      if (first) Object.assign(first, { at: null, lessonTitle: null });
      const note = store.classes.classes[0]?.notes[0];
      if (note) note.atLabel = null;
      const [session] = store.classes.classes;
      if (session) Object.assign(session, { week: 0, title: 'Welcome call' });
    });
    expect(findNote(groups, 'c-1')?.note).toMatchObject({
      moment: { label: '0:42' },
      place: 'Lesson',
    });
    expect(findNote(groups, 'k-1')?.note).toMatchObject({
      moment: { label: '34:10' },
      place: 'Welcome call',
    });
  });
});

describe('viewNotes', () => {
  it('filters by tab, and by the text or the name of what a note is about', () => {
    const groups = merge();
    expect(ids(viewNotes(groups, { source: 'consultations' }))).toEqual([['v-3', 'v-2', 'v-1']]);
    expect(ids(viewNotes(groups, { search: ' WALK ' }))).toEqual([
      ['c-1', 'c-2', 'c-3', 'c-4', 'c-5'], // the lesson is "The 10-minute walk after meals"
      ['v-2'],
    ]);
    expect(ids(viewNotes(groups, { search: 'sleep and stress' }))).toEqual([['k-1', 'k-2']]);
    expect(viewNotes(groups, { search: 'pancakes' })).toEqual([]);
  });

  it('turns the notes and the groups round for "Oldest first"', () => {
    const groups = viewNotes(merge(), { order: 'oldest' });
    expect(groups.map((group) => group.source)).toEqual(['courses', 'classes', 'consultations']);
    expect(groups[0]?.notes[0]?.id).toBe('c-5');
  });

  it("picks Home's three: the newest of each group, then the next newest", () => {
    expect(homeNotes(merge()).map(({ id }) => id)).toEqual(['c-1', 'v-3', 'k-1']);
    const noClass = merge((store) => {
      store.classes.classes = [];
    });
    expect(homeNotes(noClass).map(({ id }) => id)).toEqual(['c-1', 'v-3', 'c-2']);
  });
});

describe('note words', () => {
  it('names days the way people do', () => {
    expect(noteDay(new Date(2026, 10, 23, 1).toISOString(), NOW)).toBe('Today');
    expect(noteDay(new Date(2026, 10, 22, 23).toISOString(), NOW)).toBe('Yesterday');
    expect(noteDay(new Date(2026, 10, 18).toISOString(), NOW)).toBe('18 Nov');
    expect(noteDay(new Date(2025, 10, 18).toISOString(), NOW)).toBe('18 Nov 2025');
  });

  it('says where and when each note was written', () => {
    const groups = merge((store) => {
      const visit = store.mine.consultations[0];
      const first = visit?.notes.at(-1);
      if (visit && first) first.createdAt = new Date(2026, 10, 18, 8).toISOString();
      const createdAt = new Date(2026, 10, 22, 8).toISOString();
      const updatedAt = new Date(2026, 10, 22, 9).toISOString();
      store.mine.personal = [
        { id: 'p-1', bookingId: null, body: 'Buy oats', when: null, createdAt, updatedAt },
      ];
    });
    const detail = (id: string) => {
      const note = findNote(groups, id)?.note;
      return note && noteDetail(note, NOW);
    };
    expect(detail('c-1')).toBe('The 10-minute walk after meals · Today');
    expect(detail('v-3')).toBe('Added after the call · 20 Nov');
    expect(detail('v-2')).toBe('Written during the call · 19 Nov');
    expect(detail('v-1')).toBe('Written before the call · 18 Nov');
    expect(detail('k-1')).toBe('Class recording · Tue 17 Nov');
    expect(detail('k-2')).toBe('Class note · Tue 17 Nov');
    expect(detail('p-1')).toBe('Added yesterday');

    expect(groups.map((group) => groupDetail(group, NOW))).toEqual([
      'Course · 5 notes · last added today',
      '1 note · last added yesterday',
      'Consultation · Thu 19 Nov, 9:00 AM · 3 notes',
      'Coaching class · Week 6: Sleep and stress · Tue 17 Nov · 2 notes',
    ]);
    const personal = findNote(groups, 'p-1')?.note;
    expect(personal && noteHistory(personal)).toBe(
      'Only you can see your notes · Edited 22 Nov, 9:00 AM',
    );
    expect(tabSummary(viewNotes(groups, { source: 'consultations' }), 'consultations')).toBe(
      '3 notes from 1 consultation',
    );
  });
});

describe('notesText', () => {
  it('writes every note, grouped, with its lesson, time and day', () => {
    const text = notesText(merge(), { now: NOW, isPartial: false });

    expect(text).toMatch(/^My notes\n10 notes · saved 23 Nov 2026\n/);
    expect(text).toContain('Complete Metabolic Reset Course\nCourse · 5 notes');
    expect(text).toContain(
      '- Walk within 30 minutes of finishing dinner, not later.\n  (The 10-minute walk after meals · at 0:42 · 23 Nov 2026)',
    );
    expect(text).toContain('- Repeat the A1c blood test in 8 weeks.\n  (19 Nov 2026)');
    expect(text).not.toContain("didn't load");
  });

  it('says so when some notes are missing', () => {
    expect(notesText(merge(), { now: NOW, isPartial: true })).toContain(
      "Some of your notes didn't load, so this file isn't complete.",
    );
  });
});
