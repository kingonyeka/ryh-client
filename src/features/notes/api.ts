import { api } from '@/lib/api-client';

import { classNotesSchema, myNotesSchema } from './schemas';

// Consultation and "Just for me" notes (consultation service), and class notes (coaching
// service). Course notes are learning's own calls. Notes are private health data: nothing here
// is stored in the browser or logged.

const notePath = (id: string) => `/notes/${encodeURIComponent(id)}`;
const classNotePath = (id: string) => `/coaching/notes/${encodeURIComponent(id)}`;

export async function getMyNotes() {
  return myNotesSchema.parse(await api<unknown>('/notes'));
}

/** Without a booking, the note is "Just for me". */
export async function addMyNote(note: { body: string; bookingId?: string }) {
  await api<unknown>('/notes', { method: 'POST', body: note });
}

export async function editMyNote(id: string, body: string) {
  await api<unknown>(notePath(id), { method: 'PATCH', body: { body } });
}

export async function deleteMyNote(id: string) {
  await api<unknown>(notePath(id), { method: 'DELETE' });
}

export async function getClassNotes() {
  return classNotesSchema.parse(await api<unknown>('/coaching/notes'));
}

/** `at`: seconds into the recording, for notes written while watching it. */
export async function addClassNote(sessionId: string, note: { body: string; at?: number }) {
  await api<unknown>(`/coaching/sessions/${encodeURIComponent(sessionId)}/notes`, {
    method: 'POST',
    body: note,
  });
}

export async function editClassNote(id: string, body: string) {
  await api<unknown>(classNotePath(id), { method: 'PATCH', body: { body } });
}

export async function deleteClassNote(id: string) {
  await api<unknown>(classNotePath(id), { method: 'DELETE' });
}
