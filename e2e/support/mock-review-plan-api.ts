import type { Page } from '@playwright/test';

import type { PlanItem } from '../../src/features/plan/schemas';
import type { Report } from '../../src/features/reports/schemas';
import type { Review } from '../../src/features/reviews/schemas';
import { REVIEW_OPTIONS } from '../../src/features/reviews/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// Rating a visit and "Add to my plan" against a faked API that keeps what's saved
// (references/api-reference.md § Rating a consultation, § My plan; shapes from the backend's
// review.service.ts and plan.service.ts).

const ZONE = 'America/New_York';

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: JSON.stringify(body),
});

type PlanBody = Pick<PlanItem, 'reportId' | 'itemId' | 'days' | 'remindAt' | 'timeZone'> & {
  until: string;
};

/** `report` is the visit's report: its plan items show "In your plan" once added. */
export async function mockReviewPlanApi(page: Page, report: Report, now = new Date()) {
  const today = new Intl.DateTimeFormat('en-CA', { timeZone: ZONE }).format(now);
  const reviews = new Map<string, Review>();
  let items: PlanItem[] = [];
  let nextId = 1;
  const done = new Set<string>();

  await page.route('**/v1/reviews/options', (route) => route.fulfill(json(REVIEW_OPTIONS)));

  await page.route('**/v1/bookings/*/review', async (route) => {
    const request = route.request();
    const bookingId = new URL(request.url()).pathname.split('/').at(-2) ?? '';
    const method = request.method();
    if (method === 'PUT') {
      const body = request.postDataJSON() as Omit<Review, 'approved' | 'updatedAt'>;
      const review = {
        ...body,
        contactMe: body.contactMe ?? false,
        approved: false,
        updatedAt: now.toISOString(),
      };
      reviews.set(bookingId, review);
      return route.fulfill(json({ review }));
    }
    if (method === 'DELETE') {
      reviews.delete(bookingId);
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    return route.fulfill(json({ review: reviews.get(bookingId) ?? null, canReview: true }));
  });

  await page.route('**/v1/plan**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    const method = request.method();

    if (method === 'GET' && path === '/plan') {
      const todos = items.map((item) => ({
        planItemId: item.id,
        title: item.title,
        area: item.area,
        remindAt: item.remindAt,
        date: today,
        done: done.has(`${item.id}|${today}`),
      }));
      return route.fulfill(json({ items, ended: [], today: todos }));
    }
    if (method === 'POST' && path === '/plan/items') {
      const body = request.postDataJSON() as PlanBody;
      const source = report.content.plan[Number(body.itemId)];
      if (!source) return route.fulfill(json({ code: 'plan_item_not_found' }, 404));
      // Adding it again replaces its schedule, as the API does.
      items = items.filter((item) => item.itemId !== body.itemId);
      const id = `plan-${nextId++}`;
      const item: PlanItem = {
        id,
        planItemId: id,
        reportId: body.reportId,
        itemId: body.itemId,
        title: source.title,
        area: source.area,
        days: body.days,
        everyDay: body.days.length === 7,
        remindAt: body.remindAt,
        timeZone: body.timeZone,
        startsOn: today,
        until: body.until === 'next_visit' ? null : body.until,
        doneDates: [],
      };
      items.push(item);
      return route.fulfill(json(item, 201));
    }
    const [, , , id, action] = path.split('/');
    if (method === 'DELETE' && id) {
      items = items.filter((item) => item.id !== id);
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    if (method === 'POST' && id && action === 'done') {
      const body = request.postDataJSON() as { date: string; done: boolean };
      const key = `${id}|${body.date}`;
      if (body.done) done.add(key);
      else done.delete(key);
      return route.fulfill(json({ planItemId: id, date: body.date, done: body.done }));
    }
    return route.fallback();
  });

  // The report, with "In your plan" for what's been added (GET /reports/:id).
  await page.route(`**/v1/reports/${report.id}`, (route) => {
    if (route.request().method() !== 'GET') return route.fallback();
    const plan = report.content.plan.map((entry, index) => {
      const added = items.find((item) => item.itemId === String(index));
      return {
        ...entry,
        id: String(index),
        inPlan: added
          ? {
              planItemId: added.id,
              days: added.days,
              everyDay: added.everyDay,
              remindAt: added.remindAt,
              timeZone: added.timeZone,
              startsOn: added.startsOn,
              until: added.until,
            }
          : null,
      };
    });
    return route.fulfill(json({ ...report, content: { ...report.content, plan } }));
  });
}
