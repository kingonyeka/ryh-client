import type { Page } from '@playwright/test';

import { notesAnswers, notesStore, type NotesStore } from '../../src/features/notes/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// My notes against a faked API that remembers what's written, changed and deleted
// (references/api-reference.md § My notes; shapes from the backend's my-notes service).

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

type StoredNote = { id: string; body: string; updatedAt: string };

export async function mockNotesApi(page: Page, store: NotesStore = notesStore(new Date())) {
  let nextId = 1;
  const { mine, classes } = store;
  const lists = (): StoredNote[][] => [
    mine.personal,
    ...mine.consultations.map((visit) => visit.notes),
    ...classes.classes.map((session) => session.notes),
  ];

  await page.route(
    /\/v1\/(notes|coaching\/notes|coaching\/sessions\/[^/]+\/notes|courses\/[^/]+\/notes)/,
    async (route) => {
      const request = route.request();
      const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
      const method = request.method();
      if (method === 'OPTIONS') return route.fallback();

      if (method === 'GET') {
        const answer = notesAnswers({ course: store.course, mine, classes })[path];
        return answer ? route.fulfill(json(answer)) : route.fallback();
      }
      if (method === 'POST' && path === '/notes') {
        const { body, bookingId = null } = request.postDataJSON() as {
          body: string;
          bookingId?: string;
        };
        const visit = mine.consultations.find((item) => item.bookingId === bookingId);
        if (bookingId && !visit) return route.fulfill(json({ code: 'booking_not_found' }, 404));
        const at = new Date().toISOString();
        const note = {
          id: `new-${nextId++}`,
          bookingId,
          body,
          when: bookingId ? 'after_call' : null,
          createdAt: at,
          updatedAt: at,
        };
        (visit?.notes ?? mine.personal).unshift(note);
        return route.fulfill(json(note, 201));
      }
      const sessionId = /^\/coaching\/sessions\/([^/]+)\/notes$/.exec(path)?.[1];
      if (sessionId) {
        const { body, at = null } = request.postDataJSON() as { body: string; at?: number };
        const session = classes.classes.find((item) => item.sessionId === sessionId);
        if (!session) return route.fulfill(json({ code: 'session_not_found' }, 404));
        const now = new Date().toISOString();
        const atLabel =
          at === null ? null : `${Math.floor(at / 60)}:${String(at % 60).padStart(2, '0')}`;
        const note = { id: `new-${nextId++}`, at, atLabel, body, createdAt: now, updatedAt: now };
        session.notes.push(note);
        return route.fulfill(json({ ...note, sessionId }, 201));
      }
      const id = path.split('/').at(-1);
      const list = lists().find((items) => items.some((item) => item.id === id));
      const note = list?.find((item) => item.id === id);
      if (!list || !note) return route.fulfill(json({ code: 'note_not_found' }, 404));
      if (method === 'PATCH') {
        const { body } = request.postDataJSON() as { body: string };
        Object.assign(note, { body, updatedAt: new Date().toISOString() });
        return route.fulfill(json(note));
      }
      list.splice(list.indexOf(note), 1);
      mine.consultations = mine.consultations.filter((visit) => visit.notes.length > 0);
      return route.fulfill(json({ deleted: true }));
    },
  );
}
