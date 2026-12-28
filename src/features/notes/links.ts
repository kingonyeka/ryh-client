import type { NoteSource } from './types';

export const NOTES_HREF = '/notes';
export const SOURCE_PARAM = 'source';
export const NOTE_PARAM = 'note';

/** The tabs with their own address; "All" has none. */
export type NoteTab = Exclude<NoteSource, 'personal'>;
const TABS: readonly NoteTab[] = ['courses', 'consultations', 'classes'];

/** `?source=`; anything else is "All". */
export const parseTab = (value: string | null) => TABS.find((tab) => tab === value);

/** My notes with one of them open. */
export const noteHref = (id: string) =>
  `${NOTES_HREF}?${new URLSearchParams({ [NOTE_PARAM]: id })}`;
