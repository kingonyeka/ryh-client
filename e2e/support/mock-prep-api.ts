import type { Page } from '@playwright/test';

import type { VisitPrep } from '../../src/features/consultations/schemas';
import { CORS_HEADERS } from './mock-identity-api';

// "Before your visit" against a faked API whose tasks move on as readings are logged and results
// uploaded, as the backend's prep.service.ts works them out from the health record.

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export async function mockPrepApi(page: Page, start: VisitPrep, now = new Date()) {
  let view = structuredClone(start);
  const bookingId = view.bookingId;

  const update = (kind: string) => {
    if (!view.prep) return;
    const tasks = view.prep.tasks.map((task) => {
      if (task.kind !== kind || task.done) return task;
      const done = Math.min(task.progress.of, task.progress.done + 1);
      return { ...task, progress: { ...task.progress, done }, done: done >= task.progress.of };
    });
    view = { ...view, prep: { ...view.prep, tasks, done: tasks.filter((t) => t.done).length } };
  };

  await page.route(`**/v1/bookings/${bookingId}/prep**`, (route) => route.fulfill(json(view)));

  await page.route('**/v1/health/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    if (request.method() === 'POST' && path === '/health/readings') {
      const body = request.postDataJSON() as { kind: string; value: number; value2?: number };
      update('readings');
      return route.fulfill(
        json(
          {
            id: 'reading-1',
            kind: body.kind,
            label: 'Blood pressure',
            unit: 'mmHg',
            value: body.value,
            value2: body.value2 ?? null,
            note: null,
            measuredAt: now.toISOString(),
          },
          201,
        ),
      );
    }
    const document = {
      id: 'doc-1',
      title: 'Fasting blood test',
      kind: 'lab_result',
      takenOn: null,
      file: { name: 'results.pdf', type: 'application/pdf', size: 2048 },
      createdAt: now.toISOString(),
    };
    if (request.method() === 'POST' && path === '/health/documents') {
      update('upload');
      return route.fulfill(json(document, 201));
    }
    if (request.method() === 'GET' && path === '/health/documents/doc-1') {
      return route.fulfill(json({ ...document, link: 'https://files.example.com/doc-1' }));
    }
    return route.fallback();
  });
}
