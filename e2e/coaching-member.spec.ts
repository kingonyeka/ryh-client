import { expect, test, type Page } from '@playwright/test';

import {
  makeAssignments,
  makeQuizzes,
  makeReplays,
  makeSchedule,
} from '../src/features/coaching/test-data';
import { TEST_PRODUCTS } from '../src/features/checkout/test-data';
import {
  makeEnrolment,
  makeMe,
  makeProgramAnswer,
  NO_COHORT_OPEN,
} from '../src/features/enrollment/test-data';
import { CATALOGUE, COURSE_PRODUCTS } from '../src/features/learning/test-data';
import { NEW_MEMBER, type HomeAnswers } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi, mockImageOptimizer } from './support/mock-identity-api';
import { mockPortalApi } from './support/mock-portal-api';

// Learn's coaching place (references/Coaching, part 1) against a faked coaching service, whose
// answers follow references/api-reference.md → The 12-week program and the service's source.

const ENROLMENT = makeEnrolment();
const PATH = `/coaching/enrolments/${ENROLMENT.id}`;

const BASE: HomeAnswers = {
  ...NEW_MEMBER,
  '/courses': { courses: CATALOGUE },
  '/products': { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] },
};

const MEMBER: HomeAnswers = {
  ...BASE,
  '/coaching/program': makeProgramAnswer(),
  '/coaching/me': makeMe({
    hold: null,
    currentEnrolmentId: ENROLMENT.id,
    enrolments: [
      {
        id: ENROLMENT.id,
        status: 'active',
        state: 'running',
        cohort: { id: 'co1', name: ENROLMENT.cohort.name, startsOn: ENROLMENT.cohort.startsOn },
      },
    ],
  }),
  [PATH]: ENROLMENT,
  [`${PATH}/schedule`]: makeSchedule(),
  [`${PATH}/assignments`]: makeAssignments(),
  [`${PATH}/quizzes`]: makeQuizzes(),
  [`${PATH}/replays`]: makeReplays(),
};

const json = (body: unknown, status = 200) => ({
  status,
  headers: { ...CORS_HEADERS, 'content-type': 'application/json' },
  body: body === undefined ? '' : JSON.stringify(body),
});

/** The waitlist: POST joins (#7), DELETE leaves; /coaching/me follows. */
async function mockWaitlist(page: Page) {
  let isOnList = false;
  await page.route('**/v1/coaching/{waitlist,me}', async (route) => {
    const request = route.request();
    const method = request.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS_HEADERS });
    if (request.url().endsWith('/me')) {
      return route.fulfill(json(makeMe({ hold: null, onWaitlist: isOnList })));
    }
    if (method === 'POST') isOnList = true;
    if (method === 'DELETE') {
      isOnList = false;
      return route.fulfill({ status: 204, headers: CORS_HEADERS });
    }
    return route.fulfill(
      json(
        isOnList
          ? {
              onWaitlist: true,
              position: 7,
              joinedAt: '2026-12-01T10:00:00.000Z',
              signupsOpenAt: '2027-03-15T13:00:00.000Z',
              priorityHours: 48,
              cohort: { id: 'co-spring', name: 'April 2027', startsOn: '2027-04-12' },
            }
          : { onWaitlist: false },
        method === 'POST' ? 201 : 200,
      ),
    );
  });
}

/** `extra` fakes go last, so they answer before the general ones. */
async function openCoaching(
  page: Page,
  answers: HomeAnswers,
  extra?: (page: Page) => Promise<void>,
) {
  await mockIdentityApi(page);
  await mockImageOptimizer(page);
  await mockPortalApi(page, answers);
  await extra?.(page);
  await page.goto('/login');
  await logIn(page);
  await expect(page).toHaveURL('/home');
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Learn' }).click();
  await expect(page).toHaveURL('/learn');
  await page
    .getByRole('navigation', { name: 'Learn' })
    .getByRole('link', { name: 'Coaching' })
    .click();
  await expect(page).toHaveURL('/learn/coaching');
}

test('a member moves through the coaching tabs', async ({ page }) => {
  await openCoaching(page, MEMBER);

  const header = page.getByRole('region', { name: '12-Week Metabolic Reset' });
  await expect(header).toContainText('Week 6 of 12');
  await expect(page.getByRole('region', { name: 'Week by week' })).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your cohort' })).toContainText('12 of 15 places');

  const tabs = header.getByRole('navigation', { name: 'Coaching' });
  await tabs.getByRole('link', { name: 'Schedule' }).click();
  await expect(page).toHaveURL('/learn/coaching/schedule');
  await expect(page.getByRole('heading', { level: 2, name: '12 live classes' })).toBeVisible();

  await tabs.getByRole('link', { name: 'Assignments' }).click();
  await expect(page.getByRole('region', { name: 'Due this week' })).toContainText(
    'Meal timing log',
  );

  await tabs.getByRole('link', { name: 'Quizzes' }).click();
  await expect(page.getByRole('region', { name: 'Your quiz scores' })).toContainText(
    '1 of 12 passed',
  );

  await tabs.getByRole('link', { name: 'Replays' }).click();
  await expect(page.getByRole('heading', { level: 2, name: 'Class replays' })).toBeVisible();
  await expect(tabs.getByRole('link', { name: 'Replays' })).toHaveAttribute('aria-current', 'page');
});

test('someone outside the program sees the next cohort and how to join', async ({ page }) => {
  await openCoaching(page, { ...BASE, '/coaching/program': makeProgramAnswer() });

  await expect(
    page.getByRole('heading', { name: 'Change your metabolism with a doctor in your corner' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: 'Choose your start date' })).toHaveAttribute(
    'href',
    '/enroll/check',
  );

  // The tabs are for members only.
  await page.goto('/learn/coaching/quizzes');
  await expect(page).toHaveURL('/learn/coaching');
});

test('with no cohort open, someone joins the waitlist and leaves it', async ({ page }) => {
  await openCoaching(page, { ...BASE, '/coaching/program': NO_COHORT_OPEN }, mockWaitlist);

  await page.getByRole('button', { name: 'Join the waitlist' }).click();
  await expect(page.getByRole('heading', { name: 'You’re on the waitlist' })).toBeVisible();
  await expect(page.getByText('#7 on the list')).toBeVisible();

  await page.getByRole('button', { name: 'Leave the waitlist' }).click();
  await page
    .getByRole('dialog', { name: 'Leave the waitlist?' })
    .getByRole('button', { name: 'Leave the waitlist' })
    .click();
  await expect(
    page.getByRole('heading', { name: 'No coaching cohort is open right now' }),
  ).toBeVisible();
});
