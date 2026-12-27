import { expect, test, type Page } from '@playwright/test';

import { TEST_PRODUCTS } from '../src/features/checkout/test-data';
import {
  CATALOGUE,
  COURSE_COMPLETED,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  makeCourseDetail,
  makeLesson,
  STRENGTH,
} from '../src/features/learning/test-data';
import { NEW_MEMBER, type HomeAnswers } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { mockStripeJs, STRIPE_SECRET } from './support/mock-checkout-api';
import { mockIdentityApi, mockImageOptimizer } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Learn and the course pages (references/learn, slice 1) against a faked video service, whose
// answers follow references/api-reference.md → Courses and certificates.

const STRENGTH_PATH = `/courses/${STRENGTH.slug}`;
const RESET_PATH = '/courses/complete-metabolic-reset-course';

const ANSWERS: HomeAnswers = {
  ...NEW_MEMBER,
  '/courses': { courses: CATALOGUE },
  '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
  [STRENGTH_PATH]: makeCourseDetail({
    slug: STRENGTH.slug,
    title: STRENGTH.title,
    kind: STRENGTH.kind,
    purchase: STRENGTH.purchase,
  }),
  [`${STRENGTH_PATH}/lessons/lesson-11`]: makeLesson('lesson-11'),
  [`${STRENGTH_PATH}/lessons/lesson-12`]: makeLesson('lesson-12', {
    lesson: { ...makeLesson('lesson-12').lesson, number: '1.2', title: 'How metabolism works' },
  }),
  [RESET_PATH]: makeCourseDetail({
    access: { hasAccess: true, source: 'purchase' },
    progress: {
      percent: 38,
      completedLessons: 18,
      totalLessons: 48,
      nextLessonId: 'lesson-12',
      finished: false,
    },
  }),
  [`${RESET_PATH}/lessons/lesson-12`]: makeLesson('lesson-12', { freePreview: false }),
};

/** Vimeo's player, played by a blank page so nothing leaves the test. */
async function openLearn(page: Page, answers: HomeAnswers = ANSWERS) {
  await page.route('https://player.vimeo.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>Vimeo</title>' }),
  );
  await mockIdentityApi(page);
  // Course pictures come from Vimeo's servers: nothing leaves the test.
  await mockImageOptimizer(page);
  await mockPortalApi(page, answers);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL('/learn');
}

test('a new member finds a course and watches its free previews', async ({ page }) => {
  await openLearn(page);

  await expect(page.getByRole('tabpanel')).toContainText("You haven't started a course yet");
  const list = page.getByRole('region', { name: 'Explore courses' });
  await list.getByRole('radio', { name: 'Short courses' }).check({ force: true });
  await expect(list.getByRole('heading', { level: 3 })).toHaveText([
    'Metabolic Masterclass',
    'Strength at Home',
  ]);
  await list.getByRole('link', { name: 'View course: Strength at Home' }).click();

  await expect(page).toHaveURL('/learn/strength-at-home');
  await expect(page.getByRole('heading', { level: 1, name: 'Strength at Home' })).toBeVisible();
  await expect(page.getByRole('complementary')).toContainText('$49USD · one payment');
  await expect(page.getByRole('complementary')).toContainText(
    'Monthly payments are offered on courses of $400 and up.',
  );

  // The picture plays the first free preview here (BC·03).
  await page.getByRole('button', { name: 'Play free preview · 1.1' }).click();
  await expect(page).toHaveURL('/learn/strength-at-home?lesson=lesson-11');
  await expect(page.getByTitle('1.1 Welcome: finding your why')).toHaveAttribute(
    'src',
    /lesson-11$/,
  );

  await page.getByRole('button', { name: 'Play preview: 1.2 Lesson 1.2' }).click();
  await expect(page).toHaveURL('/learn/strength-at-home?lesson=lesson-12');
  await expect(page.getByTitle('1.2 How metabolism works')).toBeVisible();

  await page.getByRole('link', { name: 'Back to Learn' }).click();
  await expect(page).toHaveURL('/learn');
});

test('a member carries on with their course from Learn', async ({ page }) => {
  await openLearn(page, { ...ANSWERS, '/courses/mine': COURSES_IN_PROGRESS });

  await expect(page.getByRole('region', { name: 'Your learning this week' })).toContainText(
    '5-day streak',
  );
  await expect(page.getByRole('tab', { name: 'In progress 1' })).toHaveAttribute(
    'aria-selected',
    'true',
  );
  const panel = page.getByRole('tabpanel');
  await expect(panel).toContainText('38% · 18 of 48 lessons');
  await expect(
    panel.getByRole('link', { name: 'Continue Complete Metabolic Reset Course' }),
  ).toHaveAttribute('href', '/learn/complete-metabolic-reset-course/lessons/lesson-62');

  await page.getByRole('tab', { name: 'Completed 0' }).click();
  await expect(panel).toContainText('Finish its last 30 lessons to earn your first certificate.');
});

test('a member watches a lesson, keeps a note and marks it watched', async ({ page }) => {
  await openLearn(page, {
    ...ANSWERS,
    [`${RESET_PATH}/notes`]: { notes: [] },
    [`${RESET_PATH}/lessons/lesson-12`]: makeLesson('lesson-12', {
      freePreview: false,
      body: 'Walk **after** your biggest meal.',
      completed: false,
      next: null,
      tabs: { transcriptLines: 0, resources: 0, notes: 0 },
      saveProgress: true,
    }),
  });
  const sent: { path: string; body: unknown }[] = [];
  await page.route('**/v1/courses/**', async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname.replace(/^\/v1/, '');
    if (request.method() === 'GET') return route.fallback();
    sent.push({ path, body: request.postData() ? request.postDataJSON() : null });
    const json = (body: unknown, status = 200) =>
      route.fulfill({
        status,
        headers: {
          'access-control-allow-origin': 'http://localhost:3100',
          'access-control-allow-credentials': 'true',
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
      });
    if (path.endsWith('/notes')) {
      return json(
        {
          id: 'n1',
          lessonId: 'lesson-12',
          atSeconds: 0,
          at: '0:00',
          body: 'Walk after dinner',
          createdAt: new Date().toISOString(),
        },
        201,
      );
    }
    if (path.endsWith('/complete'))
      return json({ completed: true, nextLessonId: null, certificate: null });
    return json({ positionSeconds: 0, completed: false, certificate: null });
  });
  await page.goto('/learn/complete-metabolic-reset-course');
  await page
    .getByRole('complementary')
    .getByRole('link', { name: /^(Continue|Start) course$/ })
    .click();

  await expect(page).toHaveURL('/learn/complete-metabolic-reset-course/lessons/lesson-12');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Welcome: finding your why' }),
  ).toBeVisible();
  await expect(page.getByTitle('1.1 Welcome: finding your why')).toBeVisible();
  await expect(page.getByRole('tabpanel')).toContainText('Walk after your biggest meal.');

  await page.getByRole('tab', { name: 'Notes' }).click();
  await page.getByRole('textbox', { name: 'Add a note' }).fill('Walk after dinner');
  await page.getByRole('button', { name: 'Save note' }).click();
  await expect
    .poll(() => sent.map((item) => item.path))
    .toContain(`${RESET_PATH}/lessons/lesson-12/notes`);

  await page.getByRole('button', { name: 'Mark as watched' }).click();
  await expect
    .poll(() => sent.map((item) => item.path))
    .toContain(`${RESET_PATH}/lessons/lesson-12/complete`);
  await page.getByRole('link', { name: /^Exit to/ }).click();
  await expect(page).toHaveURL('/learn/complete-metabolic-reset-course');
});

test('on a phone, Learn and a course page fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openLearn(page);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  await expect(page.getByRole('region', { name: 'Explore courses' })).toBeVisible();
  expect(await fits()).toBe(true);
  await page.goto('/learn/strength-at-home');
  await expect(page.getByRole('complementary')).toBeVisible();
  expect(await fits()).toBe(true);
});

const ORDER_ID = '33333333-3333-4333-8333-333333333333';

/**
 * Commerce and the video service for one purchase: the course opens once the test checkout page
 * (staging's, as in booking.spec.ts) marks the order paid (Payments → POST /v1/checkout, the order,
 * its sync; Courses → access arrives after the payment).
 */
async function mockCoursePurchase(page: Page) {
  const state = { isPaid: false };
  const order = () => ({
    id: ORDER_ID,
    reference: 'ORD-COURSE01',
    status: state.isPaid ? 'paid' : 'pending_payment',
    currency: 'USD',
    total: 4_900,
    lines: [{ name: 'Strength at Home', kind: 'course', refId: STRENGTH.slug, unitAmount: 4_900 }],
    pendingPayment: state.isPaid ? null : { id: 'pay-1', provider: 'stripe', mode: 'embedded' },
    payments: state.isPaid ? [{ id: 'pay-1', amount: 4_900 }] : [],
  });
  const json = (body: unknown, status = 200) => ({
    status,
    headers: {
      'access-control-allow-origin': 'http://localhost:3100',
      'access-control-allow-credentials': 'true',
      'content-type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  await mockStripeJs(page, ORDER_ID);
  await page.route('**/v1/**', async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace(/^\/v1/, '');
    const key = `${request.method()} ${path}`;
    // Stripe's card form "paid" (mockStripeJs).
    if (key === 'POST /dev/stripe-paid') {
      state.isPaid = true;
      return route.fulfill(json({}));
    }
    if (key === 'GET /checkout/quote') {
      return route.fulfill(
        json({
          currency: 'USD',
          country: 'US',
          provider: 'stripe',
          checkoutMode: 'embedded',
          items: [
            {
              productId: `id-${STRENGTH.slug}`,
              slug: STRENGTH.slug,
              name: 'Strength at Home',
              unitAmount: 4_900,
            },
          ],
          subtotal: 4_900,
          credit: null,
          total: 4_900,
          dueToday: 4_900,
        }),
      );
    }
    if (key === 'POST /checkout') {
      const current = order();
      return route.fulfill(
        json(
          {
            order: current,
            payment: {
              ...current.pendingPayment,
              amount: 4_900,
              currency: 'USD',
              clientSecret: STRIPE_SECRET,
              publishableKey: 'pk_test_e2e',
              expiresAt: new Date(Date.now() + 1_800_000).toISOString(),
            },
            credit: null,
            guestToken: null,
          },
          201,
        ),
      );
    }
    if (key === `GET /orders/${ORDER_ID}` || key === `POST /orders/${ORDER_ID}/sync`) {
      return route.fulfill(json(order()));
    }
    if (key === `GET ${STRENGTH_PATH}`) {
      const detail = ANSWERS[STRENGTH_PATH] as ReturnType<typeof makeCourseDetail>;
      return route.fulfill(
        json(
          state.isPaid
            ? {
                ...detail,
                access: { hasAccess: true, source: 'purchase' },
                progress: { ...detail.progress, nextLessonId: 'lesson-12' },
              }
            : detail,
        ),
      );
    }
    return route.fallback();
  });
}

test('a member buys a course and lands in it', async ({ page }) => {
  test.slow();
  await openLearn(page);
  await mockCoursePurchase(page);
  await page.goto('/learn/strength-at-home');

  // Buy (BC·03) → Unlock your course (BC·05), Stripe's form opening by itself.
  const checkout = page.waitForRequest(
    (sent) => sent.method() === 'POST' && sent.url().endsWith('/v1/checkout'),
  );
  await page.getByRole('link', { name: 'Buy for $49' }).click();
  await expect(page).toHaveURL(/\/learn\/strength-at-home\/unlock/);
  const summary = page.getByRole('region', { name: 'Order summary' });
  await expect(summary).toContainText('Strength at Home');
  await expect(summary).toContainText('Total today (USD)$49.00');
  expect((await checkout).postDataJSON()).toEqual({
    country: 'US',
    items: [{ productId: `id-${STRENGTH.slug}` }],
  });

  await page.getByRole('button', { name: `Pay with Stripe pk_test_e2e ${STRIPE_SECRET}` }).click();

  // Back from Stripe → Your course is unlocked (BC·08).
  await expect(page).toHaveURL(`/learn/strength-at-home/unlocked?order=${ORDER_ID}`, {
    timeout: 15_000,
  });
  await expect(
    page.getByRole('heading', { level: 1, name: 'Your course is unlocked' }),
  ).toBeVisible();
  await expect(page.getByText('$49.00 USD')).toBeVisible();
  await page.getByRole('link', { name: 'Start learning' }).click();
  await expect(page).toHaveURL('/learn/strength-at-home/lessons/lesson-12');
  await expect(page.getByRole('heading', { level: 1, name: 'How metabolism works' })).toBeVisible();
});

const CERTIFICATE = COURSE_COMPLETED.completed[0]?.certificate;

test('a member opens the certificate of a course they finished', async ({ page }) => {
  await openLearn(page, {
    ...ANSWERS,
    '/courses/mine': COURSE_COMPLETED,
    '/certificates': { certificates: [CERTIFICATE] },
    '/certificates/cert-2': CERTIFICATE,
  });

  await page
    .getByRole('region', { name: 'You finished Complete Metabolic Reset Course' })
    .getByRole('link', { name: 'View certificate' })
    .click();

  await expect(page).toHaveURL('/certificates/cert-2');
  await expect(page.getByRole('heading', { level: 1, name: 'Your certificate' })).toBeVisible();
  await expect(page.getByRole('figure', { name: 'Certificate RYH-CR-0417' })).toContainText(
    'Jane Test',
  );
  await expect(page.getByRole('region', { name: 'Certificate details' })).toContainText(
    'RYH-CR-0417',
  );
  await expect(page.getByRole('link', { name: 'Add to LinkedIn' })).toBeVisible();

  // Your certificates (CT·01): the list, opened from the portal.
  await page.goto('/certificates');
  await expect(page.getByRole('heading', { level: 1, name: 'Your certificates' })).toBeVisible();
  await page.getByRole('link', { name: `View: ${CERTIFICATE?.title ?? ''}` }).click();
  await expect(page).toHaveURL('/certificates/cert-2');
});

test('anyone with the link can check a certificate', async ({ page }) => {
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  await mockPortalApi(page, { ...ANSWERS, '/certificates/cert-2': CERTIFICATE });
  await page.goto('/certificates/cert-2');

  // CT·04: the plain frame (logo and Help), never the member tabs.
  await expect(page.getByRole('heading', { level: 1, name: 'Certificate check' })).toBeVisible();
  await expect(page.getByText('Verified certificate')).toBeVisible();
  await expect(page.getByRole('region', { name: 'Who can see this' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Help' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Add to LinkedIn' })).toHaveCount(0);
});
