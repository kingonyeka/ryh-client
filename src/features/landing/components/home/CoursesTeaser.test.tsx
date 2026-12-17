import { screen, within } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { CoursesTeaser } from './CoursesTeaser';

describe('CoursesTeaser', () => {
  it('shows the two self-paced courses with their free intros coming soon', () => {
    renderWithClient(<CoursesTeaser />);

    const section = within(screen.getByRole('region', { name: 'Learn at your own pace.' }));
    const courses = section
      .getAllByRole('article')
      .map((article) => within(article).getByRole('heading', { level: 3 }).textContent);
    expect(courses).toEqual(['The Complete Metabolic Course', 'The Stubborn Weight Masterclass']);
    expect(section.getByText('$297')).toBeVisible();
    expect(section.getByText('$97')).toBeVisible();
    expect(
      section.getAllByRole('button', { name: 'Watch the free intro (coming soon)' }),
    ).toHaveLength(2);
  });

  it('lists what every course includes and links to all courses', () => {
    renderWithClient(<CoursesTeaser />);

    expect(screen.getByRole('heading', { level: 3, name: 'Every course includes' })).toBeVisible();
    [
      'A free intro preview before you pay',
      'Watch on your phone, tablet or TV',
      'Audio versions for walks and drives',
      'Workbook and full transcripts',
      'Lifetime access, go at your own pace',
      'Credited toward the 12-week program',
    ].forEach((item) => expect(screen.getByText(item)).toBeVisible());
    expect(screen.getByRole('link', { name: 'Browse all courses' })).toHaveAttribute(
      'href',
      '/courses',
    );
  });
});
