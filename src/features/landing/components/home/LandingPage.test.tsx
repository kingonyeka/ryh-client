import { screen } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { LandingPage } from './LandingPage';

import { getNextCohort } from '../../content/cohort';

// The 11 January 2027 cohort, as offered in December 2026.
const COHORT = getNextCohort(new Date('2026-12-07T12:00:00Z'));

describe('LandingPage', () => {
  it('opens with one h1, the two ways in and the trust points', () => {
    renderWithClient(<LandingPage cohort={COHORT} />);

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Feel lighter. Live fuller.' }),
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    // The same words on every assessment button (feedback round 5): the hero's comes first.
    const assessment = screen.getAllByRole('link', { name: 'Take the free assessment' });
    expect(assessment[0]).toHaveAttribute('href', '/assessment');
    expect(assessment.length).toBeGreaterThan(1);
    expect(screen.getByRole('link', { name: 'Create an Account' })).toHaveAttribute(
      'href',
      '/signup',
    );
    ['Dual board-certified MD', 'Physician-reviewed', 'Private & secure'].forEach((point) =>
      expect(screen.getByText(point)).toBeVisible(),
    );
  });

  it('runs through its sections in the order drawn', () => {
    renderWithClient(<LandingPage cohort={COHORT} />);

    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual([
      'What members are saying',
      'Six things that decide your weight.',
      'Start with a doctor who listens.',
      'A coaching, not a diet.',
      'Learn at your own pace.',
      'Real people. Real lives.',
      "Questions? We've got answers.",
      'Start with what your body is telling you.',
    ]);
  });

  it('describes the hero photo', () => {
    renderWithClient(<LandingPage cohort={COHORT} />);

    expect(screen.getByRole('img', { name: /Four smiling women/ })).toBeVisible();
  });
});
