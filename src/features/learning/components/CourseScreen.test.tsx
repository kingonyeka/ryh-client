import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TEST_PRODUCTS } from '@/features/checkout/test-data';
import { api, ApiError } from '@/lib/api-client';
import { getCurrentAccount } from '@/lib/auth';
import { TEST_ACCOUNT } from '@/test/account';
import { recordPage, resetPageHistory } from '@/hooks/usePageHistory';
import { renderWithClient } from '@/test/render';

import type { CourseDetail } from '../schemas';
import { COURSE_PRODUCTS, makeCertificate, makeCourseDetail, makeLesson } from '../test-data';
import { CourseScreen } from './CourseScreen';

let mockSearch = '';
const mockReplace = jest.fn((url: string) => {
  mockSearch = url.replace(/^\?/, '');
});

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), replace: mockReplace }),
  useSearchParams: () => new URLSearchParams(mockSearch),
}));
jest.mock('@/lib/auth', () => ({
  ...jest.requireActual('@/lib/auth'),
  getCurrentAccount: jest.fn(),
}));
jest.mock('@/lib/api-client', () => ({
  ...jest.requireActual('@/lib/api-client'),
  api: jest.fn(),
}));

const SLUG = 'complete-metabolic-reset-course';
const COURSE_PATH = `/courses/${SLUG}`;
const mockApi = jest.mocked(api);

function answerWith(
  course: CourseDetail | (() => never),
  products: unknown[] = [...TEST_PRODUCTS, ...COURSE_PRODUCTS],
) {
  mockApi.mockImplementation(async (path) => {
    if (path === '/products') return { products };
    if (path === COURSE_PATH) return typeof course === 'function' ? course() : course;
    const lesson = /\/lessons\/(.+)$/.exec(path)?.[1];
    if (lesson === 'lesson-14') {
      throw new ApiError(409, { code: 'video_not_ready', status: 409 });
    }
    if (lesson) return makeLesson(lesson, { freePreview: lesson.startsWith('lesson-1') });
    throw new ApiError(404, { status: 404 });
  });
}

async function renderCourse(
  course: CourseDetail | (() => never) = makeCourseDetail(),
  products?: unknown[],
) {
  answerWith(course, products);
  const view = renderWithClient(<CourseScreen slug={SLUG} />);
  return view;
}

const player = () => screen.findByTitle(/^1\.1|^\d\.\d/);
const side = () => screen.findByRole('complementary');

/** BC·02: a $449 course that can be paid in 3 monthly payments. */
const MONTHLY_PRODUCT = {
  ...COURSE_PRODUCTS[0]!,
  prices: [
    {
      currency: 'USD',
      unitAmount: 44_900,
      plans: [
        { installments: 1, amount: 44_900, total: 44_900 },
        { installments: 3, amount: 14_967, total: 44_900 },
      ],
    },
  ],
};

describe('CourseScreen', () => {
  beforeEach(() => {
    // jsdom doesn't scroll.
    Element.prototype.scrollIntoView = jest.fn();
    jest.useFakeTimers({ now: new Date('2026-12-21T12:00:00Z'), advanceTimers: true });
    mockApi.mockReset();
    mockReplace.mockClear();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  afterEach(() => jest.useRealTimers());

  it('shows the course, its free preview on the picture and what it costs (BC·03)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const view = await renderCourse();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Complete Metabolic Reset Course' }),
    ).toBeVisible();
    expect(screen.getByText('Self-paced')).toBeVisible();
    expect(screen.getByText('Locked · 2 free preview lessons')).toBeVisible();
    expect(screen.getByText('5 modules · 48 lessons')).toBeVisible();
    expect(screen.getByText('6h 40m')).toBeVisible();
    expect(screen.getByText('Certificate when you finish')).toBeVisible();
    expect(screen.getByRole('region', { name: "What you'll learn" })).toHaveTextContent(
      'Why eating less stops working',
    );

    const price = await side();
    expect(await within(price).findByText('$297')).toBeVisible();
    expect(price).toHaveTextContent('USD · one payment');
    expect(price).toHaveTextContent('Monthly payments are offered on courses of $400 and up.');
    expect(within(price).queryByRole('radio')).not.toBeInTheDocument();
    expect(within(price).getByRole('link', { name: 'Buy for $297' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock`,
    );
    for (const item of [
      '48 lessons with transcripts',
      'Workbook (PDF)',
      'Lifetime access, on phone and computer',
      'Certificate signed by Dr. Dieter',
      'Secure payment by Stripe',
    ]) {
      expect(price).toHaveTextContent(item);
    }
    // Nothing plays until asked.
    expect(mockApi).not.toHaveBeenCalledWith(expect.stringContaining('/lessons/'));

    await user.click(screen.getByRole('button', { name: 'Play free preview · 1.1' }));
    expect(mockReplace).toHaveBeenCalledWith('?lesson=lesson-11', { scroll: false });
    view.rerender(<CourseScreen slug={SLUG} />);
    expect(await player()).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/1029384756?h=abc#lesson-11',
    );
    expect(screen.getByText('Now playing')).toBeVisible();
  });

  it('offers 3 monthly payments on a course of $400 and up (BC·01, BC·02)', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderCourse(makeCourseDetail(), [MONTHLY_PRODUCT]);

    const price = await side();
    const full = await within(price).findByRole('radio', { name: /Pay in full/ });
    expect(full).toBeChecked();
    expect(full).toHaveAccessibleName(/One payment today/);
    expect(within(price).getByRole('link', { name: 'Buy for $449' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock`,
    );
    expect(price).not.toHaveTextContent('Monthly payments are offered');

    await user.click(within(price).getByRole('radio', { name: /3 monthly payments/ }));
    expect(price).toHaveTextContent('$149.67USD a month · 3 payments');
    expect(price).toHaveTextContent('About $149.67 a month');
    expect(within(price).getByRole('link', { name: 'Buy · $149.67 today' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock?plan=3`,
    );
    expect(
      within(price).getByText(
        'Then $149.67 on 21 Jan and $149.66 on 21 Feb 2027. Total $449. You keep full access while you pay.',
      ),
    ).toBeVisible();
  });

  it('opens the first module, plays its previews and keeps the rest locked', async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    await renderCourse();

    const outline = await screen.findByRole('region', { name: 'Modules and lessons' });
    expect(outline).toHaveTextContent('48 lessons · 6h 40m');
    const first = within(outline).getByRole('button', { name: /^Module 1/ });
    expect(first).toHaveAttribute('aria-expanded', 'true');
    expect(within(outline).getAllByText('Free preview')).toHaveLength(2);
    await user.click(within(outline).getByRole('button', { name: 'Play preview: 1.2 Lesson 1.2' }));
    expect(mockReplace).toHaveBeenCalledWith('?lesson=lesson-12', { scroll: false });

    const second = within(outline).getByRole('button', { name: /^Module 2/ });
    expect(second).toHaveAttribute('aria-expanded', 'false');
    expect(second).toHaveTextContent('3 lessons · 26 min');
    expect(second).toHaveTextContent('Locked');
    await user.click(second);
    expect(second).toHaveAttribute('aria-expanded', 'true');
    expect(within(outline).getByText('2.1 Lesson 2.1')).toBeVisible();
    await user.click(first);
    expect(first).toHaveAttribute('aria-expanded', 'false');
  });

  it('opens the lesson player when the course comes with their program (BC·04)', async () => {
    const owned = makeCourseDetail({
      access: { hasAccess: true, source: 'program' },
      modules: makeCourseDetail().modules.map((module) => ({
        ...module,
        lessons: module.lessons.map((lesson) => ({ ...lesson, locked: false })),
      })),
      progress: {
        percent: 38,
        completedLessons: 18,
        totalLessons: 48,
        minutesLeft: 247,
        nextLessonId: 'lesson-22',
        finished: false,
        streakDays: 5,
      },
      certificate: makeCertificate(),
    });
    await renderCourse(owned);

    const card = await side();
    expect(card).toHaveTextContent('Included with your program');
    expect(card).toHaveTextContent('Part of your 12-Week Metabolic Reset. Nothing to pay.');
    expect(card).toHaveTextContent('38% · 18 of 48 lessons · 4h 7m left');
    expect(card).toHaveTextContent('Comes with your program membership');
    expect(card).not.toHaveTextContent('Buy');
    expect(within(card).getByRole('button', { name: 'Download certificate' })).toBeVisible();

    const lessonPage = `/learn/${SLUG}/lessons/lesson-22`;
    expect(within(card).getByRole('link', { name: 'Continue course' })).toHaveAttribute(
      'href',
      lessonPage,
    );
    expect(screen.getByRole('link', { name: 'Continue lesson 2.2' })).toHaveAttribute(
      'href',
      lessonPage,
    );
    expect(screen.queryByText('Free preview')).not.toBeInTheDocument();
    // Nothing plays here: progress is saved in the player.
    expect(mockApi).not.toHaveBeenCalledWith(expect.stringContaining('/lessons/'));
    expect(
      screen.getByRole('link', { name: 'Play: 1.1 Welcome: finding your why' }),
    ).toHaveAttribute('href', `/learn/${SLUG}/lessons/lesson-11`);
    expect(screen.getByRole('link', { name: 'Read: 1.3 Lesson 1.3' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-13`,
    );
  });

  it('starts a course they bought at its first lesson', async () => {
    await renderCourse(
      makeCourseDetail({
        access: { hasAccess: true, source: 'purchase' },
        progress: { ...makeCourseDetail().progress!, nextLessonId: null },
      }),
    );

    const card = await side();
    expect(card).toHaveTextContent('This course is yours');
    expect(card).not.toHaveTextContent('Comes with your program membership');
    expect(within(card).getByRole('link', { name: 'Start course' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-11`,
    );
    expect(screen.getByRole('link', { name: 'Play lesson 1.1' })).toBeVisible();
  });

  it('says when a course is not on sale, or its price did not load', async () => {
    const { unmount } = await renderCourse(makeCourseDetail(), TEST_PRODUCTS);
    expect(await screen.findByText("This course isn't on sale right now")).toBeVisible();
    expect(screen.queryByRole('link', { name: /^Buy/ })).not.toBeInTheDocument();
    unmount();

    mockApi.mockImplementation(async (path) => {
      if (path === COURSE_PATH) return makeCourseDetail();
      throw new ApiError(503, { status: 503 });
    });
    renderWithClient(<CourseScreen slug={SLUG} />);
    expect(
      await screen.findByText("This course isn't on sale right now", {}, { timeout: 8000 }),
    ).toBeVisible();
  });

  it("says when a lesson's video isn't ready", async () => {
    mockSearch = 'lesson=lesson-14';
    await renderCourse(
      makeCourseDetail({
        modules: makeCourseDetail().modules.map((module, index) =>
          index === 0
            ? {
                ...module,
                lessons: [
                  ...module.lessons,
                  { ...module.lessons[0]!, id: 'lesson-14', number: '1.4' },
                ],
              }
            : module,
        ),
      }),
    );

    expect(
      await screen.findByText(
        "This lesson's video is still being prepared. Please try again later.",
      ),
    ).toBeVisible();
  });

  it('goes back to where the course was opened from, else to Learn (newest fixes)', async () => {
    resetPageHistory();
    const { unmount } = await renderCourse();
    expect(await screen.findByRole('link', { name: 'Back to Learn' })).toHaveAttribute(
      'href',
      '/learn',
    );
    unmount();

    recordPage('/home');
    recordPage('/learn/complete-metabolic-reset-course');
    await renderCourse();
    expect(await screen.findByRole('link', { name: 'Back to Home' })).toHaveAttribute(
      'href',
      '/home',
    );
    resetPageHistory();
  });

  describe('without an account', () => {
    beforeEach(() => {
      resetPageHistory();
      jest.mocked(getCurrentAccount).mockResolvedValue(null);
    });

    it('shows the course and its price, and goes back to the public courses', async () => {
      await renderCourse(makeCourseDetail({ progress: null }));

      expect(await screen.findByRole('link', { name: 'Back to Courses' })).toHaveAttribute(
        'href',
        '/courses',
      );
      expect(await screen.findByRole('link', { name: 'Buy for $297' })).toHaveAttribute(
        'href',
        `/learn/${SLUG}/unlock`,
      );
      // An owner who opens the "Your course is ready" email logged out.
      expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
        'href',
        `/login?next=${encodeURIComponent(`/learn/${SLUG}`)}`,
      );
      expect(mockReplace).not.toHaveBeenCalled();
    });

    it('plays the first preview when a public page asks for one', async () => {
      mockSearch = 'lesson=preview';
      await renderCourse(makeCourseDetail({ progress: null }));

      expect(await player()).toHaveAttribute('src', expect.stringContaining('#lesson-11'));
    });
  });

  it('says when the course is gone', async () => {
    await renderCourse(() => {
      throw new ApiError(404, { code: 'course_not_found', status: 404 });
    });

    expect(await screen.findByText("We couldn't find this course")).toBeVisible();
    expect(screen.getByRole('link', { name: 'See every course' })).toHaveAttribute(
      'href',
      '/learn',
    );
  });

  it('offers to try again when the course fails to load', async () => {
    const user = userEvent.setup();
    await renderCourse(() => {
      throw new ApiError(503, { status: 503 });
    });

    expect(
      await screen.findByText("We couldn't load this course", {}, { timeout: 5000 }),
    ).toBeVisible();
    answerWith(makeCourseDetail());
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { level: 1 })).toBeVisible();
  });
});
