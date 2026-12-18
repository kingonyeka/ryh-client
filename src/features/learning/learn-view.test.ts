import { courseKindLabel, courseMeta, formatMinutes, lessonHref } from './course-format';
import { coursePrice } from './course-price';
import { featuredCourse, learnView, matchesKind, matchesSearch } from './learn-view';
import {
  CATALOGUE,
  COURSE_COMPLETED,
  COURSE_PRODUCTS,
  COURSES_IN_PROGRESS,
  makeCourse,
  MASTERCLASS,
  NO_COURSES,
  STRENGTH,
} from './test-data';

describe('learnView', () => {
  it('starts someone new with every course (L·A1)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: NO_COURSES, isInProgram: false });
    expect(view.top).toBe('start');
    expect(view.yours).toBeUndefined();
    expect(view.explore).toMatchObject({ title: 'Pick where to start', hasFilters: true });
    expect(view.explore.courses).toHaveLength(3);
  });

  it('puts the program first for its members, whatever else they have (L·M1)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: COURSE_COMPLETED, isInProgram: true });
    expect(view.top).toBe('coaching');
    // Nothing going: no "Continue learning".
    expect(view.yours).toBeUndefined();
    expect(view.explore).toMatchObject({ title: 'Explore courses', hasFilters: false });
  });

  it('pairs their one course with one they do not have, and leaves it out of the rest', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: COURSES_IN_PROGRESS, isInProgram: false });
    expect(view.top).toBe('continue');
    expect(view.pairsWell?.slug).toBe(MASTERCLASS.slug);
    expect(view.explore.courses.map((course) => course.slug)).toEqual([STRENGTH.slug]);
  });

  it('shows the latest certificate once a course is finished (L·A8)', () => {
    const view = learnView({ catalogue: CATALOGUE, mine: COURSE_COMPLETED, isInProgram: false });
    expect(view.top).toBe('completed');
    expect(view.certificate?.number).toBe('RYH-CR-0417');
    expect(view.yours?.title).toBe('Completed');
  });

  it('has nothing to pair when they already have the others', () => {
    const owned = CATALOGUE.map((course) => ({ ...course, hasAccess: true }));
    const view = learnView({ catalogue: owned, mine: COURSES_IN_PROGRESS, isInProgram: false });
    expect(view.pairsWell).toBeUndefined();
  });
});

describe('filters', () => {
  it('counts mini courses as short, and finds by title or subtitle', () => {
    expect(matchesKind(STRENGTH, 'short')).toBe(true);
    expect(matchesKind(MASTERCLASS, 'short')).toBe(true);
    expect(matchesKind(makeCourse(), 'short')).toBe(false);
    expect(matchesKind(makeCourse(), 'self_paced')).toBe(true);
    expect(matchesKind(makeCourse(), 'programs')).toBe(false);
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

  it('names the kind, or that coaching includes it', () => {
    expect(courseKindLabel(STRENGTH)).toBe('Mini course');
    expect(courseKindLabel({ kind: 'webinar' })).toBe('Course');
    expect(courseKindLabel(makeCourse(), true)).toBe('Included with coaching');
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
