import type { Page } from '@playwright/test';

import type { WeightEntry } from '../../src/features/progress/schemas';
import { weightEntries, weightSummary, withChanges } from '../../src/features/progress/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// My weight journey against a faked API that remembers what's logged, edited and deleted
// (references/api-reference.md § My weight journey; shapes from the backend's weight.service.ts).

/** Over this change since the last entry, POST asks first: 422 weight_check (as the API). */
const WEIGHT_CHECK_KG = 3;

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

export async function mockWeightApi(page: Page, now = new Date()) {
  // Oldest first, without the fields the API works out.
  let rows: Omit<WeightEntry, 'changeKg' | 'isNewLow'>[] = [...weightEntries(now)]
    .reverse()
    .map(({ changeKg: _change, isNewLow: _low, ...row }) => row);
  let nextId = rows.length + 1;
  const entries = () => withChanges(rows).reverse();
  const saved = (id: string) => {
    const summary = weightSummary(now, entries());
    const entry = entries().find((item) => item.id === id);
    return { entry, lostKg: summary.lostKg, toGoalKg: summary.toGoalKg, streakWeeks: 6 };
  };
  const sortRows = () => rows.sort((a, b) => Date.parse(a.takenAt) - Date.parse(b.takenAt));

  await page.route('**/v1/weight**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');
    const method = request.method();

    if (method === 'GET' && path === '/weight')
      return route.fulfill(json(weightSummary(now, entries())));
    if (method === 'GET' && path === '/weight/entries') {
      const from = url.searchParams.get('from');
      const list = entries().filter(
        (entry) => !from || entry.takenAt >= new Date(from).toISOString(),
      );
      return route.fulfill(json({ entries: list }));
    }
    if (method === 'GET' && path === '/weight/entries.csv') {
      return route.fulfill({
        status: 200,
        headers: {
          ...CORS_HEADERS,
          'content-type': 'text/csv',
          'content-disposition': 'attachment; filename="my-weight.csv"',
        },
        body: 'Date,Weight (kg)\n',
      });
    }
    if (method === 'POST' && path === '/weight/entries') {
      const body = request.postDataJSON() as Omit<WeightEntry, 'id'> & { confirmed?: boolean };
      const last = rows.at(-1);
      const change = last ? body.weightKg - last.weightKg : 0;
      if (!body.confirmed && Math.abs(change) > WEIGHT_CHECK_KG && last) {
        return route.fulfill(
          json(
            {
              title: 'Is this right?',
              status: 422,
              code: 'weight_check',
              changeKg: Math.round(change * 10) / 10,
              lastWeightKg: last.weightKg,
            },
            422,
          ),
        );
      }
      const id = `entry-${nextId++}`;
      rows.push({
        id,
        weightKg: body.weightKg,
        takenAt: body.takenAt,
        waistCm: body.waistCm ?? null,
        feeling: body.feeling ?? null,
        note: body.note ?? null,
        editedAt: null,
      });
      sortRows();
      return route.fulfill(json(saved(id), 201));
    }
    const id = path.split('/').at(-1) ?? '';
    const row = rows.find((item) => item.id === id);
    if (!row) return route.fulfill(json({ status: 404, code: 'weight_entry_not_found' }, 404));
    if (method === 'PATCH') {
      const body = request.postDataJSON() as Partial<WeightEntry>;
      Object.assign(row, body, { editedAt: now.toISOString() });
      sortRows();
      return route.fulfill(json(saved(id)));
    }
    if (method === 'DELETE') {
      rows = rows.filter((item) => item.id !== id);
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    return route.fallback();
  });
}
