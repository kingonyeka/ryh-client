import { coursePrice } from './course-price';
import {
  courseKindLabel,
  courseMeta,
  formatMinutes,
  lessonCounts,
  lessonHref,
} from './course-format';
import {
  closestToFinish,
  featuredCourse,
  learnView,
  matchesFilter,
  matchesSearch,
} from './learn-view';
import {
  CATALOGUE,
  COURSE_COMPLETED,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  makeCourse,
  makeMyCourse,
  MASTERCLASS,
  NO_COURSES,
  STRENGTH,
} from './test-data';

describe('learnView', () => {
  it('welcomes someone with nothing yet, on the In progress tab (LV·06)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: NO_COURSES });
    expect(view.isNew).toBe(true);
    expect(view.defaultTab).toBe('inProgress');
    expect(view.yoursTitle).toBe('Your courses');
    expect(view.explore).toEqual(CATALOGUE);
    expect(view.justCompleted).toBeUndefined();
    expect(view.closest).toBeUndefined();
  });

  it('puts what they are doing first, and leaves their courses out of Explore (LV·01)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: COURSES_IN_PROGRESS });
    expect(view.isNew).toBe(false);
    expect(view.defaultTab).toBe('inProgress');
    expect(view.yoursTitle).toBe('Pick up where you left off');
    expect(view.explore.map((course) => course.id)).toEqual(['course-3', 'course-2']);
    expect(view.closest?.id).toBe('course-1');
  });

  it('shows a course just finished on top when nothing is going (LV·05)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: COURSE_COMPLETED });
    expect(view.defaultTab).toBe('completed');
    expect(view.justCompleted?.isOnTop).toBe(true);
    expect(view.justCompleted?.finished?.certificate?.number).toBe('RYH-CR-0417');
  });

  it('puts it after their courses when something is going (LV·04)', () => {
    const mine = {
      ...COURSES_IN_PROGRESS,
      justCompleted: COURSE_COMPLETED.justCompleted,
      completed: COURSE_COMPLETED.completed,
    };
    expect(learnView({ catalogue: CATALOGUE, mine }).justCompleted?.isOnTop).toBe(false);
  });

  it('counts from the API when it says, else from the lists', () => {
    const mine = { ...NO_COURSES, notStarted: [makeMyCourse()], counts: undefined };
    const view = learnView({ catalogue: CATALOGUE, mine });
    expect(view.counts).toEqual({ inProgress: 0, completed: 0, notStarted: 1 });
    expect(view.defaultTab).toBe('notStarted');
  });

  it('finds the course nearest the end', () => {
    const half = makeMyCourse({
      id: 'b',
      progress: { percent: 50, completedLessons: 3, totalLessons: 6 },
    });
    expect(closestToFinish([makeMyCourse(), half])).toBe(half);
  });
});

describe('filters', () => {
  it("counts mini courses as short, coaching as the program's, and finds by title or subtitle", () => {
    expect(matchesFilter(STRENGTH, 'short')).toBe(true);
    expect(matchesFilter(MASTERCLASS, 'short')).toBe(true);
    expect(matchesFilter(makeCourse(), 'short')).toBe(false);
    expect(matchesFilter(makeCourse(), 'self_paced')).toBe(true);
    expect(matchesFilter(makeCourse(), 'coaching')).toBe(true);
    expect(matchesFilter(STRENGTH, 'coaching')).toBe(false);
    expect(matchesFilter(STRENGTH, 'all')).toBe(true);
    expect(matchesSearch(STRENGTH, '  MUSCLE ')).toBe(true);
    expect(matchesSearch({ title: 'Sleep', subtitle: null }, 'sleep')).toBe(true);
    expect(matchesSearch(STRENGTH, 'sleep')).toBe(false);
  });

  it('features the first course with a free preview', () => {
    expect(featuredCourse([makeCourse({ freePreviews: 0 }), STRENGTH])).toBe(STRENGTH);
    expect(featuredCourse([])).toBeUndefined();
  });
});

describe('course text', () => {
  it('says how long and how big a course is', () => {
    expect(formatMinutes(52)).toBe('52 min');
    expect(formatMinutes(400)).toBe('6h 40m');
    expect(formatMinutes(120)).toBe('2h');
    expect(courseMeta({ modules: 13, lessons: 48, minutes: 400 })).toBe(
      '13 modules · 48 lessons · 6h 40m',
    );
    expect(courseMeta({ modules: 1, lessons: 1, minutes: 5 })).toBe('1 lesson · 5 min');
  });

  it('names the kind, and counts what a course has', () => {
    expect(courseKindLabel(STRENGTH)).toBe('Mini course');
    expect(courseKindLabel(makeCourse())).toBe('Self-paced');
    expect(courseKindLabel({ kind: 'webinar' })).toBe('Course');
    expect(lessonCounts({ modules: 4, lessons: 12 })).toBe('4 modules · 12 lessons');
    expect(lessonCounts({ modules: 1, lessons: 1 })).toBe('1 lesson');
    expect(lessonHref('a b', 'l/1')).toBe('/learn/a%20b/lessons/l%2F1');
  });

  it('prices a course in the local currency, never a free one or one not on sale', () => {
    expect(coursePrice(COURSE_PRODUCTS, makeCourse(), 'NGN')).toBe('₦150,000');
    expect(coursePrice(COURSE_PRODUCTS, makeCourse(), 'USD')).toBe('$297');
    expect(coursePrice(COURSE_PRODUCTS, makeCourse({ tier: 'free' }), 'USD')).toBeUndefined();
    expect(
      coursePrice(COURSE_PRODUCTS, makeCourse({ slug: 'new', purchase: null }), 'USD'),
    ).toBeUndefined();
  });
});
