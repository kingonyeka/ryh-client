import { screen, waitFor, within } from '@testing-library/react';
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

function answerWith(course: CourseDetail | (() => never)) {
  mockApi.mockImplementation(async (path) => {
    if (path === '/products') return { products: [...TEST_PRODUCTS, ...COURSE_PRODUCTS] };
    if (path === COURSE_PATH) return typeof course === 'function' ? course() : course;
    const lesson = /\/lessons\/(.+)$/.exec(path)?.[1];
    if (lesson === 'lesson-14') {
      throw new ApiError(409, { code: 'video_not_ready', status: 409 });
    }
    if (lesson) return makeLesson(lesson, { freePreview: lesson.startsWith('lesson-1') });
    throw new ApiError(404, { status: 404 });
  });
}

async function renderCourse(course: CourseDetail | (() => never) = makeCourseDetail()) {
  answerWith(course);
  const view = renderWithClient(<CourseScreen slug={SLUG} />);
  return view;
}

const player = () => screen.findByTitle(/^1\.1|^\d\.\d/);

describe('CourseScreen', () => {
  beforeEach(() => {
    // jsdom doesn't scroll.
    Element.prototype.scrollIntoView = jest.fn();
    mockApi.mockReset();
    mockReplace.mockClear();
    mockSearch = '';
    jest.mocked(getCurrentAccount).mockResolvedValue(TEST_ACCOUNT);
  });

  it('plays the first free preview and shows what unlocking costs (L·A2)', async () => {
    await renderCourse();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Complete Metabolic Reset Course' }),
    ).toBeVisible();
    const video = await player();
    expect(video).toHaveAttribute(
      'src',
      'https://player.vimeo.com/video/1029384756?h=abc#lesson-11',
    );
    expect(mockApi).toHaveBeenCalledWith(`${COURSE_PATH}/lessons/lesson-11`);
    expect(screen.getByText('Free preview · 1.1 Welcome: finding your why')).toBeVisible();

    const side = screen.getByRole('complementary');
    expect(side).toHaveTextContent("You're watching a free preview");
    expect(side).toHaveTextContent('$297one-time');
    expect(within(side).getByRole('link', { name: 'Unlock full course · $297' })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/unlock`,
    );
    expect(side).toHaveTextContent('48 video and reading lessons');
    expect(side).toHaveTextContent('Downloadable workbook');
    expect(side).toHaveTextContent('Counts toward the 12-Week Program if you join later');
    expect(screen.getByText('Why eating less stops working')).toBeVisible();
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toHaveTextContent(
      'Learn / Complete Metabolic Reset Course',
    );
  });

  it('moves through the previews, and keeps the rest locked', async () => {
    const user = userEvent.setup();
    const { rerender } = await renderCourse();
    await player();

    await user.click(screen.getByRole('button', { name: 'Watch next free preview' }));
    expect(mockReplace).toHaveBeenCalledWith('?lesson=lesson-12', { scroll: false });
    rerender(<CourseScreen slug={SLUG} />);
    await waitFor(() => expect(mockApi).toHaveBeenCalledWith(`${COURSE_PATH}/lessons/lesson-12`));

    // Locked lessons and readings can't be played here.
    expect(screen.queryByRole('button', { name: /1\.3 Lesson 1\.3/ })).not.toBeInTheDocument();
    expect(screen.getByText('+ 1 more module · unlock with the course')).toBeVisible();
    await user.click(screen.getByRole('button', { name: /Module 2/ }));
    expect(screen.getByText('2.1 Lesson 2.1').closest('div')).toHaveTextContent('Locked');
    await user.click(screen.getByRole('button', { name: 'Expand all' }));
    expect(screen.getByRole('button', { name: 'Collapse all' })).toBeVisible();
  });

  it('shows their progress and opens the lesson player when the course is theirs', async () => {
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

    const side = await screen.findByRole('complementary');
    expect(side).toHaveTextContent('Included with your coaching');
    expect(side).toHaveTextContent('38% complete');
    expect(side).toHaveTextContent('18 of 48 lessons · 4h 7m left');
    expect(side).not.toHaveTextContent('Unlock');
    expect(within(side).getByRole('button', { name: 'Download certificate' })).toBeVisible();
    expect(screen.queryByText(/more modules/)).not.toBeInTheDocument();

    const player = `/learn/${SLUG}/lessons/lesson-22`;
    expect(within(side).getByRole('link', { name: 'Continue lesson' })).toHaveAttribute(
      'href',
      player,
    );
    expect(screen.getByRole('link', { name: 'Continue the course' })).toHaveAttribute(
      'href',
      player,
    );
    // Nothing plays here: progress is saved in the player.
    expect(mockApi).not.toHaveBeenCalledWith(expect.stringContaining('/lessons/'));
    // Modules start closed; every lesson opens in the player.
    await userEvent.setup().click(screen.getByRole('button', { name: /^Module 1/ }));
    expect(screen.getByRole('link', { name: /1\.3 Lesson 1\.3/ })).toHaveAttribute(
      'href',
      `/learn/${SLUG}/lessons/lesson-13`,
    );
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
