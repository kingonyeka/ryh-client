import { expect, test } from '@playwright/test';

import { TEST_PRODUCTS } from '../src/features/checkout/test-data';
import {
  COURSE_PRODUCTS,
  makeCourse,
  makeCourseDetail,
  makeLesson,
} from '../src/features/learning/test-data';
import { mockIdentityApi, mockImageOptimizer } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

test('searching the courses narrows the list', async ({ page }) => {
  await page.goto('/courses');
  await expect(page).toHaveTitle('Courses | Reclaim Your Health');

  // Video courses only (feedback round 5).
  const grid = page.getByRole('region', { name: 'All courses' });
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(2);

  await page.getByRole('searchbox', { name: 'Search courses' }).fill('masterclass');
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(1);
  await expect(
    grid.getByRole('heading', { level: 3, name: 'The Stubborn Weight Masterclass' }),
  ).toBeVisible();

  await page.getByRole('searchbox', { name: 'Search courses' }).fill('');
  await expect(grid.getByRole('heading', { level: 3 })).toHaveCount(2);
});

test('a visitor watches the free preview, and logs in only to buy', async ({ page }) => {
  const slug = 'complete-course';
  const purchase = { kind: 'course', refId: slug };
  await page.route('https://player.vimeo.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>Vimeo</title>' }),
  );
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  await mockPortalApi(page, {
    '/courses': { courses: [makeCourse({ slug, purchase, freePreviews: 2 })] },
    [`/courses/${slug}`]: makeCourseDetail({ slug, purchase, progress: null }),
    [`/courses/${slug}/lessons/lesson-11`]: makeLesson('lesson-11', { saveProgress: false }),
    '/products': {
      products: [...TEST_PRODUCTS, { ...COURSE_PRODUCTS[0], slug, refId: slug }],
    },
  });
  await page.goto('/courses');

  await page.getByRole('link', { name: 'Preview free' }).click();
  await expect(page).toHaveURL(`/learn/${slug}?lesson=preview`);
  await expect(page.getByTitle('1.1 Welcome: finding your why')).toBeVisible();
  // The plain frame: no member tabs.
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Back to Courses' })).toBeVisible();

  await page.getByRole('link', { name: /^Buy for/ }).click();
  await expect(page).toHaveURL(`/login?next=${encodeURIComponent(`/learn/${slug}/unlock`)}`);
});
