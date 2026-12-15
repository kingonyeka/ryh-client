import type { Page } from '@playwright/test';

import type { VisitQuestion, VisitRoom } from '../../src/features/visit/schemas';
import { makeVisitQuestion, makeVisitRoom } from '../../src/features/visit/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// One visit, layered over mockPortalApi. Shapes follow references/api-reference.md → The visit.
// The room is the API's own test room (`provider: "fake"`), as on staging without Daily.

/** Fakes the visit. `set` changes it from Dr. Dieter's side; `sent` is what the app posted. */
export async function mockVisit(page: Page, bookingId: string, initial: Partial<VisitRoom> = {}) {
  let room = makeVisitRoom(initial);
  let questions: VisitQuestion[] = [];
  const sent: { path: string; body: unknown }[] = [];
  const base = `/bookings/${bookingId}/visit`;

  await page.route('**/v1/**', (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    const method = request.method();
    if (!path.startsWith(base) || method === 'OPTIONS') return route.fallback();

    const reply = (body: unknown) =>
      route.fulfill({
        status: 200,
        headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
        body: JSON.stringify(body),
      });
    if (method === 'GET') return reply(path === base ? room : { questions });

    const body = (request.postData() ? request.postDataJSON() : {}) as Record<string, string>;
    sent.push({ path: path.slice(base.length), body });
    if (path === `${base}/check-in`) {
      room = { ...room, state: 'waiting', checkedInAt: new Date().toISOString() };
      return reply(room);
    }
    if (path === `${base}/join`) {
      room = { ...room, state: 'in_progress', admitted: true };
      return reply({ provider: 'fake', roomUrl: 'https://api.example.com/room', token: 'fake.t' });
    }
    if (path === `${base}/questions`) {
      const question = makeVisitQuestion({ id: body.clientId, prompt: body.prompt });
      questions = [...questions, question];
      return reply(question);
    }
    const question = questions.find(({ id }) => path === `${base}/questions/${id}/answer`);
    if (!question) return route.fallback();
    const answered = { ...question, answer: body.answer ?? null, answeredAt: 'now' };
    questions = questions.map((item) => (item.id === question.id ? answered : item));
    return reply(answered);
  });

  return {
    sent,
    set(patch: Partial<VisitRoom>) {
      room = { ...room, ...patch };
    },
    ask(question: Partial<VisitQuestion>) {
      questions = [...questions, makeVisitQuestion({ askedBy: 'clinician', ...question })];
    },
  };
}
