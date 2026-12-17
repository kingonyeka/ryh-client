import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { CoursesPage } from './CoursesPage';

function grid() {
  return within(screen.getByRole('region', { name: 'All courses & programs' }));
}

describe('CoursesPage', () => {
  it('opens with one h1 and the featured course', () => {
    renderWithClient(<CoursesPage />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn at your own pace.' }),
    ).toBeVisible();
    const featured = within(screen.getByRole('article', { name: 'The Complete Metabolic Course' }));
    expect(featured.getByText('55 lessons')).toBeVisible();
    expect(featured.getByText('$297')).toBeVisible();
    ['Start the course', 'Preview free', 'Play the free preview'].forEach((name) =>
      expect(featured.getByRole('button', { name: `${name} (coming soon)` })).toHaveAttribute(
        'aria-disabled',
        'true',
      ),
    );
  });

  it('lists the four courses, linking the program and leaving the rest coming soon', () => {
    renderWithClient(<CoursesPage />);

    expect(
      grid()
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual([
      '12-Week Metabolic Reset',
      'The Complete Metabolic Course',
      'The Stubborn Weight Masterclass',
      'Fit Consultation',
    ]);
    expect(grid().getByRole('link', { name: 'See program' })).toHaveAttribute('href', '/coaching');
    expect(grid().getByRole('button', { name: 'Book (coming soon)' })).toBeVisible();
    expect(grid().getByText('$1,497')).toBeVisible();
  });

  it('narrows the courses as you search, and clears an empty search', async () => {
    const user = userEvent.setup();
    renderWithClient(<CoursesPage />);

    const search = screen.getByRole('searchbox', { name: 'Search courses' });
    await user.type(search, 'masterclass');
    expect(
      grid()
        .getAllByRole('heading', { level: 3 })
        .map((h) => h.textContent),
    ).toEqual(['The Stubborn Weight Masterclass']);

    await user.clear(search);
    await user.type(search, 'blood sugar');
    expect(grid().getByText('No courses match “blood sugar”.')).toBeVisible();
    await user.click(grid().getByRole('button', { name: 'Clear search' }));
    expect(search).toHaveValue('');
    expect(grid().getAllByRole('heading', { level: 3 })).toHaveLength(4);
  });

  it('moves the results up under the search while searching, then puts the hero back', async () => {
    const user = userEvent.setup();
    renderWithClient(<CoursesPage />);
    const featured = () => screen.queryByRole('article', { name: 'The Complete Metabolic Course' });

    const search = screen.getByRole('searchbox', { name: 'Search courses' });
    await user.type(search, 'reset');

    expect(featured()).not.toBeInTheDocument();
    expect(screen.queryByText(/Short, doctor-made courses/)).toBeNull();
    // Still the page's one h1 for screen readers, only hidden from view.
    expect(
      screen.getByRole('heading', { level: 1, name: 'Learn at your own pace.' }),
    ).toBeInTheDocument();
    expect(screen.getByText('1 match for “reset”')).toBeInTheDocument();
    expect(search).toHaveFocus();

    await user.clear(search);
    expect(featured()).toBeInTheDocument();
  });

  it('compares course and coaching in a table that says what is included', () => {
    renderWithClient(<CoursesPage />);

    const table = within(screen.getByRole('table'));
    expect(table.getAllByRole('columnheader').map((h) => h.textContent)).toEqual([
      'What you get',
      'Self-paced course',
      '12-week coaching',
    ]);
    const coachingRow = within(table.getByRole('row', { name: /Small cohort of 15/ }));
    expect(coachingRow.getAllByRole('cell').map((cell) => cell.textContent)).toEqual([
      '—Not included',
      'Included',
    ]);
    expect(table.getByRole('row', { name: /Price/ })).toHaveTextContent('$1,497 or 3 × $549');
  });

  it('offers the free video', () => {
    renderWithClient(<CoursesPage />);

    expect(screen.getByRole('heading', { level: 2, name: 'Watch first, free.' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Watch free video (coming soon)' })).toHaveAttribute(
      'aria-disabled',
      'true',
    );
  });
});
