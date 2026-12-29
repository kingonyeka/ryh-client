import { expect, test, type Page } from '@playwright/test';

import {
  makeAssignmentDetail,
  makeAssignments,
  makeClassLobby,
  makeQuizAttempt,
  makeQuizResult,
  makeQuizzes,
  makeReplayPlay,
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
import { notesStore } from '../src/features/notes/test-data';
import { NEW_MEMBER, type HomeAnswers } from '../src/features/portal/test-data';
import { logIn } from './support/log-in';
import { CORS_HEADERS, mockIdentityApi, mockImageOptimizer } from './support/mock-identity-api';
import { mockNotesApi } from './support/mock-notes-api';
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
  await expect(page.getByRole('link', { name: 'Join the January cohort' })).toHaveAttribute(
    'href',
    '/enroll/check?from=%2Flearn%2Fcoaching',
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

/** Week 3's assignment and quiz, remembering what's sent (the coaching service's answers). */
async function mockWeekThree(page: Page) {
  let detail = makeAssignmentDetail({ submission: null });
  let answers: Record<string, string> = { q1: 'a', q2: 'b' };
  const file = {
    id: 'file-log',
    name: 'meal-log.png',
    bytes: 1_800_000,
    contentType: 'image/png',
    url: 'https://files.example.com/meal-log.png',
  };
  const submission = () =>
    detail.submission ?? {
      id: 'sub-3',
      status: 'draft',
      answers: {},
      files: [],
      submittedAt: null,
      feedback: null,
      focusNext: null,
      reviewerName: null,
      reviewedAt: null,
      updatedAt: new Date().toISOString(),
    };
  await page.route(`**/v1${PATH}/assignments/3**`, async (route) => {
    const request = route.request();
    const method = request.method();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS_HEADERS });
    if (request.url().endsWith('/files') && method === 'POST') {
      detail = { ...detail, state: 'draft', submission: { ...submission(), files: [file] } };
      return route.fulfill(json(file, 201));
    }
    if (request.url().endsWith('/submit')) {
      const now = new Date().toISOString();
      detail = {
        ...detail,
        state: 'submitted',
        submission: { ...submission(), status: 'submitted', submittedAt: now },
      };
      return route.fulfill(json(detail));
    }
    if (method === 'PUT') {
      const sent = (request.postDataJSON() as { answers: Record<string, string> }).answers;
      const current = submission();
      detail = {
        ...detail,
        state: 'draft',
        submission: {
          ...current,
          answers: { ...current.answers, ...sent },
          updatedAt: new Date().toISOString(),
        },
      };
    }
    return route.fulfill(json(detail));
  });
  await page.route(
    '**/v1/coaching/{enrolments/*/quizzes/3/attempts,quiz-attempts/**}',
    async (route) => {
      const request = route.request();
      const method = request.method();
      if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS_HEADERS });
      if (request.url().endsWith('/answers')) {
        const { questionKey, option } = request.postDataJSON() as {
          questionKey: string;
          option: string;
        };
        answers = { ...answers, [questionKey]: option };
        return route.fulfill(json({ answers, answered: Object.keys(answers).length, total: 5 }));
      }
      if (request.url().endsWith('/submit')) {
        return route.fulfill(
          json(makeQuizAttempt({ answers, submitted: true, result: makeQuizResult() })),
        );
      }
      if (request.url().endsWith('/attempts') && Object.keys(answers).length === 5) answers = {};
      return route.fulfill(json(makeQuizAttempt({ answers }), 201));
    },
  );
}

test('a member writes, attaches and submits an assignment', async ({ page }) => {
  await openCoaching(page, MEMBER, mockWeekThree);
  await page
    .getByRole('navigation', { name: 'Coaching' })
    .getByRole('link', { name: 'Assignments' })
    .click();
  await page.getByRole('link', { name: 'Start assignment' }).click();

  await expect(page).toHaveURL('/learn/coaching/assignments/3');
  await expect(
    page.getByRole('heading', { level: 1, name: '3-day meal timing log' }),
  ).toBeVisible();
  await page.getByRole('textbox', { name: /When did you usually eat/ }).fill('Around 9 pm');
  await page.getByRole('textbox', { name: /one change/ }).fill('Dinner by 8');
  await page.getByRole('button', { name: 'Save draft' }).click();
  await expect(page.getByText('Draft saved just now')).toBeVisible();

  await page.getByLabel(/Drag a file here or browse/).setInputFiles({
    name: 'meal-log.png',
    mimeType: 'image/png',
    buffer: Buffer.from('png'),
  });
  await expect(page.getByText('1.8 MB · uploaded')).toBeVisible();

  await page.getByRole('button', { name: 'Submit assignment' }).click();
  await expect(
    page.getByRole('heading', { name: "Waiting for Dr. Dieter's feedback" }),
  ).toBeVisible();
  await expect(page.getByRole('region', { name: 'Your submission' })).toContainText('Dinner by 8');
});

test('a member takes the week’s quiz, sees the results and retakes it', async ({ page }) => {
  await openCoaching(page, MEMBER, mockWeekThree);
  await page
    .getByRole('navigation', { name: 'Coaching' })
    .getByRole('link', { name: 'Quizzes' })
    .click();
  await page.getByRole('link', { name: 'Start quiz' }).click();

  await expect(page).toHaveURL('/learn/coaching/quizzes/3');
  await expect(page.getByText('Question 3 of 5')).toBeVisible();
  for (const position of [3, 4, 5]) {
    await expect(page.getByText(`Question ${position} of 5`)).toBeVisible();
    await page.getByRole('radio', { name: /Option B/ }).check({ force: true });
    const next = position === 5 ? 'Finish quiz' : 'Next question';
    await page.getByRole('button', { name: next }).click();
  }

  await expect(page.getByRole('heading', { level: 1, name: 'Nice work, Jane' })).toBeVisible();
  await expect(page.getByText('Correct answer: Water or herbal tea')).toBeVisible();
  await page.getByRole('button', { name: 'Retake quiz' }).click();
  await expect(page.getByText('Question 1 of 5')).toBeVisible();
});

/** Week 6's class, joinable now, in the backend's test room; and week 2's replay. */
async function mockClasses(page: Page) {
  const startsAt = new Date(Date.now() + 5 * 60_000).toISOString();
  let rating: number | null = null;
  await page.route('**/v1/coaching/sessions/**', async (route) => {
    const request = route.request();
    const method = request.method();
    const url = request.url();
    if (method === 'OPTIONS') return route.fulfill({ status: 204, headers: CORS_HEADERS });
    if (url.endsWith('/join')) {
      return route.fulfill(
        json({
          roomUrl: 'http://localhost:8000/v1/coaching/dev-room/ryh-class-ses-6',
          token: 'tok',
          expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        }),
      );
    }
    if (url.endsWith('/rating')) {
      rating = (request.postDataJSON() as { rating: number }).rating;
      return route.fulfill(json({ rating }));
    }
    if (url.endsWith('/replay')) return route.fulfill(json(makeReplayPlay()));
    if (url.endsWith('/replay/progress'))
      return route.fulfill(json({ positionSeconds: 0, watched: false }));
    if (url.endsWith('/transcript')) {
      return route.fulfill(
        json({
          sessionId: 'ses-2',
          title: 'Blood sugar basics',
          text: 'Dr. Dieter: Welcome back.',
        }),
      );
    }
    return route.fulfill(
      json(
        makeClassLobby(startsAt, {
          id: 'ses-6',
          week: 6,
          title: 'Movement that fits your life',
          you: { attended: rating !== null, rating },
        }),
      ),
    );
  });
  await page.route('https://player.vimeo.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<!DOCTYPE html><title>Vimeo</title>' }),
  );
}

test('a member joins the live class, chats, leaves and rates it', async ({ page }) => {
  await openCoaching(page, MEMBER, mockClasses);
  await page.getByRole('link', { name: 'Join live class' }).first().click();

  await expect(page).toHaveURL('/learn/coaching/classes/ses-6');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Week 6 · Movement that fits your life' }),
  ).toBeVisible();
  await page.getByRole('button', { name: 'Join class' }).click();

  await expect(page.getByText(/Test room:/)).toBeVisible();
  const panel = page.getByRole('region', { name: 'Class chat, people and notes' });
  await panel.getByRole('textbox', { name: 'Message everyone' }).fill('Hello all');
  await panel.getByRole('textbox', { name: 'Message everyone' }).press('Enter');
  await expect(panel.getByRole('list', { name: 'Messages' })).toContainText('Hello all');
  await page.getByRole('button', { name: 'Notes', exact: true }).click();
  await expect(panel.getByRole('textbox', { name: 'Add a note' })).toBeVisible();
  await expect(panel.getByRole('textbox', { name: 'Message everyone' })).toBeHidden();
  await page.getByRole('button', { name: 'Chat', exact: true }).click();
  await page.getByRole('button', { name: 'Raise hand' }).click();
  await expect(panel.getByText(/1st to speak/)).toBeVisible();

  await page.getByRole('button', { name: 'Leave class' }).click();
  await expect(page).toHaveURL('/learn/coaching/classes/ses-6/ended');
  await expect(page.getByRole('heading', { level: 1, name: /Thanks for joining/ })).toBeVisible();
  // Click the drawn star, as a person would: forcing a click on the hidden radio could land on
  // whatever is drawn over it and be lost.
  const fiveStars = page.getByRole('radio', { name: '5 stars' });
  await page.locator('label').filter({ has: fiveStars }).click();
  await expect(fiveStars).toBeChecked();
  await expect(page.getByText(/your rating helps/)).toBeVisible();
});

test('a member takes notes on a recording, at the moment it is at', async ({ page }) => {
  const store = notesStore(new Date());
  const [session] = store.classes.classes;
  if (session) Object.assign(session, { sessionId: 'ses-2', week: 2, title: 'Blood sugar basics' });
  await openCoaching(page, MEMBER, async () => {
    await mockClasses(page);
    await mockNotesApi(page, store);
  });
  await page.goto('/learn/coaching/replays/ses-2');

  const notes = page.getByRole('region', { name: 'Notes' });
  await expect(notes.getByRole('button', { name: 'Play from 34:10' })).toBeVisible();
  await notes.getByRole('textbox', { name: 'Add a note' }).fill('Fruit with protein.');
  await notes.getByRole('button', { name: 'Save note' }).click();
  // The recording opens where they left off, 40 minutes in.
  await expect(notes.getByRole('button', { name: 'Play from 40:00' })).toBeVisible();
  await expect(notes.getByRole('textbox', { name: 'Add a note' })).toHaveValue('');

  await notes.getByRole('button', { name: 'Edit note: Fruit with protein.' }).click();
  await notes.getByRole('textbox', { name: 'Edit note' }).fill('Fruit, with protein first.');
  await notes.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(notes.getByText('Fruit, with protein first.')).toBeVisible();
});

test('a member watches a replay with its transcript', async ({ page }) => {
  await openCoaching(page, MEMBER, mockClasses);
  await page.goto('/learn/coaching/replays/ses-2');

  await expect(
    page.getByRole('heading', { level: 1, name: 'Week 2 · Blood sugar basics' }),
  ).toBeVisible();
  await expect(page.getByTitle('Week 2 · Blood sugar basics')).toHaveAttribute('src', /#t=2400s$/);
  await expect(page.getByRole('region', { name: 'Transcript' })).toContainText(
    'Dr. Dieter: Welcome back.',
  );
  await page.getByRole('link', { name: /^Exit to/ }).click();
  await expect(page).toHaveURL('/learn/coaching/replays');
});
