import type { NoteSource } from './types';

/** The API's own limits: lesson notes are shorter than the rest. */
const COURSE_NOTE_MAX = 2000;
const NOTE_MAX = 5000;

export const maxLength = (source: NoteSource) =>
  source === 'courses' ? COURSE_NOTE_MAX : NOTE_MAX;
