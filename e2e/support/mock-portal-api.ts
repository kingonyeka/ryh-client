import type { Page } from '@playwright/test';

import { NEW_MEMBER, type HomeAnswers } from '../../src/features/portal/test-data';
import { CORS_HEADERS } from './mock-identity-api';

// What Home reads for a signed-in member, layered over mockIdentityApi: a GET listed in `answers`
// is served from there, anything else falls back. Shapes are the features' own test data, which
// follow references/api-reference.md.

/** Fakes a member's bookings, program, courses, certificates and messages (new by default). */
export async function mockPortalApi(page: Page, answers: HomeAnswers = NEW_MEMBER) {
  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    if (request.method() !== 'GET') return route.fallback();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');
    const body = answers[`${path}${url.search}`] ?? answers[path];
    if (body === undefined) return route.fallback();
    return route.fulfill({
      status: 200,
      headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
      body: JSON.stringify(body),
    });
  });
}
