import { expect, test, type Page } from '@playwright/test';

import { TEST_PRODUCTS } from '../src/features/checkout/test-data';
import {
  CATALOGUE,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  makeCourseDetail,
  makeLesson,
  STRENGTH,
} from '../src/features/learning/test-data';
import { NEW_MEMBER, type HomeAnswers } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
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

  const list = page.getByRole('region', { name: 'Pick where to start' });
  await list.getByRole('radio', { name: 'Short courses' }).check({ force: true });
  await expect(list.getByRole('heading', { level: 3 })).toHaveText([
    'Metabolic Masterclass',
    'Strength at Home',
  ]);
  await list.getByRole('link', { name: 'Preview free: Strength at Home' }).click();

  await expect(page).toHaveURL('/learn/strength-at-home');
  await expect(page.getByRole('heading', { level: 1, name: 'Strength at Home' })).toBeVisible();
  const video = page.getByTitle('1.1 Welcome: finding your why');
  await expect(video).toHaveAttribute('src', /lesson-11$/);
  await expect(page.getByRole('complementary')).toContainText('$49one-time');

  await page.getByRole('button', { name: 'Watch next free preview' }).click();
  await expect(page).toHaveURL('/learn/strength-at-home?lesson=lesson-12');
  await expect(page.getByTitle('1.2 How metabolism works')).toBeVisible();

  await page
    .getByRole('navigation', { name: 'Breadcrumb' })
    .getByRole('link', { name: 'Learn' })
    .click();
  await expect(page).toHaveURL('/learn');
});

test('a member carries on with their course from Learn', async ({ page }) => {
  await openLearn(page, { ...ANSWERS, '/courses/mine': COURSES_IN_PROGRESS });

  const hero = page.getByRole('region', { name: '6.2 The 10-minute walk after meals' });
  await expect(hero).toContainText('38% · 18 of 48 watched');
  await hero.getByRole('link', { name: 'View course content' }).click();

  await expect(page).toHaveURL('/learn/complete-metabolic-reset-course');
  await expect(page.getByRole('complementary')).toContainText('You have this course');
  await expect(page.getByTitle(/^1\.1 /)).toHaveAttribute('src', /lesson-12$/);
});

test('on a phone, Learn and a course page fit the screen', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await openLearn(page);
  const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

  await expect(page.getByRole('region', { name: 'Pick where to start' })).toBeVisible();
  expect(await fits()).toBe(true);
  await page.goto('/learn/strength-at-home');
  await expect(page.getByRole('complementary')).toBeVisible();
  expect(await fits()).toBe(true);
});
