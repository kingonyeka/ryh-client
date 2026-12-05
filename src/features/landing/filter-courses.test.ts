import { COURSE_CARDS } from './content/courses';
import { filterCourses } from './filter-courses';

const titles = (query: string) => filterCourses(COURSE_CARDS, query).map((course) => course.title);

describe('filterCourses', () => {
  it('keeps every course for an empty search', () => {
    expect(filterCourses(COURSE_CARDS, '   ')).toHaveLength(4);
  });

  it('matches the title, label and details, ignoring case', () => {
    expect(titles('MASTERCLASS')).toEqual(['The Stubborn Weight Masterclass']);
    expect(titles('self-paced')).toEqual(['The Complete Metabolic Course']);
    expect(titles('Dr. Dieter')).toEqual(['Fit Consultation']);
  });

  it('needs every word to match', () => {
    expect(titles('metabolic course')).toEqual([
      '12-Week Metabolic Reset',
      'The Complete Metabolic Course',
    ]);
    expect(titles('blood sugar')).toEqual([]);
  });
});
