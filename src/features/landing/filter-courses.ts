import type { CourseCard } from './types';

/** Courses whose title, label or details contain every word typed, ignoring case. */
export function filterCourses(courses: readonly CourseCard[], query: string) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return courses;

  return courses.filter((course) => {
    const text = `${course.title} ${course.eyebrow} ${course.meta}`.toLowerCase();
    return words.every((word) => text.includes(word));
  });
}
