import { screen, within } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { CoachingTeaser } from './CoachingTeaser';

import { getNextCohort } from '../../content/cohort';

// The 11 January 2027 cohort, as offered in December 2026.
const COHORT = getNextCohort(new Date('2026-12-07T12:00:00Z'));

describe('CoachingTeaser', () => {
  it('sums up the 12 weeks and links to the coaching page with the price', () => {
    renderWithClient(<CoachingTeaser cohort={COHORT} />);

    const section = within(screen.getByRole('region', { name: 'A coaching, not a diet.' }));
    expect(section.getAllByRole('listitem').map((item) => item.textContent)).toContain(
      // Plain text: only prominent numbers count up (user).
      'Cohorts capped at 15, so coaching stays useful',
    );
    expect(section.getByRole('link', { name: 'Explore the coaching' })).toHaveAttribute(
      'href',
      '/coaching',
    );
    expect(section.getByText('$1,497 or 3 × $549')).toBeVisible();
  });

  it('shows the next cohort on the photo', () => {
    renderWithClient(<CoachingTeaser cohort={COHORT} />);

    expect(screen.getByText('Starts Mon, 11 January')).toBeVisible();
    expect(screen.getByText('Weekly live coaching · 15 places per cohort')).toBeVisible();
    expect(screen.getByRole('img', { name: /Three women sitting together/ })).toBeVisible();
  });

  it('ends with the cohort card: the phases now live on the coaching page', () => {
    renderWithClient(<CoachingTeaser cohort={COHORT} />);

    expect(screen.queryByText('Weeks 9–12')).not.toBeInTheDocument();
  });
});
