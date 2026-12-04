import { render, screen, within } from '@testing-library/react';

import { CoachingTeaser } from './CoachingTeaser';

describe('CoachingTeaser', () => {
  it('sums up the 12 weeks and links to the coaching page with the price', () => {
    render(<CoachingTeaser />);

    const section = within(screen.getByRole('region', { name: 'A coaching, not a diet.' }));
    expect(section.getByText('Cohorts capped at 12, so coaching stays useful')).toBeVisible();
    expect(section.getByRole('link', { name: 'Explore the coaching' })).toHaveAttribute(
      'href',
      '/coaching',
    );
    expect(section.getByText('$1,497 or 3 × $549')).toBeVisible();
  });

  it('shows the next cohort on the photo', () => {
    render(<CoachingTeaser />);

    expect(screen.getByText('Starts Mon, 11 January')).toBeVisible();
    expect(screen.getByText('Weekly live coaching · 8 of 12 places taken')).toBeVisible();
    expect(screen.getByRole('img', { name: /Three women sitting together/ })).toBeVisible();
  });

  it('lists the three phases as headed cards', () => {
    render(<CoachingTeaser />);

    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Understand',
      'Reset',
      'Sustain',
    ]);
    expect(screen.getByText('Weeks 9–12')).toBeVisible();
  });
});
