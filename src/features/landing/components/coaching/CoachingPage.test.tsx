import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { CoachingPage } from './CoachingPage';

import { getNextCohort } from '../../content/cohort';

// The 11 January 2027 cohort, as offered in December 2026.
const COHORT = getNextCohort(new Date('2026-12-07T12:00:00Z'));

describe('CoachingPage', () => {
  it('opens with the program, its tags and the ways to join', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(
      screen.getByRole('heading', { level: 1, name: 'The 12-Week Metabolic Reset' }),
    ).toBeVisible();
    ['12 weeks', 'Weekly live coaching', '12 per cohort', 'Course included'].forEach((tag) =>
      expect(screen.getByText(tag)).toBeVisible(),
    );
    expect(screen.getByRole('link', { name: 'Book a Fit Consultation · $149' })).toHaveAttribute(
      'href',
      '/book/time?type=fit',
    );
    // The hero and the "Next cohort" card both say "Join the January cohort".
    const joins = screen.getAllByRole('link', { name: 'Join the January cohort' });
    expect(joins).toHaveLength(2);
    joins.forEach((link) => expect(link).toHaveAttribute('href', '/enroll/cohort'));
  });

  it('shows the next cohort from the shared cohort data', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    const card = within(screen.getByRole('complementary', { name: 'Next cohort' }));
    expect(card.getByText('Begins Monday, January 11')).toBeVisible();
    expect(card.getByText('$1,497')).toBeVisible();
    expect(card.getByText('or 3 monthly payments of $549')).toBeVisible();
    expect(card.getByText('12 places per cohort')).toBeVisible();
    expect(screen.getByRole('img', { name: '12 places per cohort' })).toBeVisible();
  });

  it('says who it is for and who should look elsewhere', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    expect(
      screen.getByRole('heading', {
        level: 2,
        name: 'Built for people who are tired of starting over.',
      }),
    ).toBeVisible();
    expect(
      screen.getByRole('heading', { level: 3, name: 'This is built for you if' }),
    ).toBeVisible();
    expect(screen.getByText('You want a promised number on the scale')).toBeVisible();
  });

  it('walks through the four steps and ends with the price and the program', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    const places = within(
      screen.getByRole('region', { name: '12 places. 12 weeks. One physician.' }),
    );
    expect(places.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Understand',
      'Reset',
      'Support',
      'Sustain',
    ]);
    expect(places.getByText('$1,497 or 3 × $549')).toBeVisible();
    expect(
      places.getByText(/Next cohort begins Monday, January 11 · 12 places per cohort/),
    ).toBeVisible();
    expect(places.getByRole('link', { name: 'See the 12-week program' })).toHaveAttribute(
      'href',
      '#modules',
    );
  });

  it('lists all twelve modules in three phases, where the program link lands', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    const modules = screen.getByRole('region', { name: 'Twelve modules. One question each.' });
    expect(modules).toHaveAttribute('id', 'modules');
    const content = within(modules);
    expect(content.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Understand',
      'Reset',
      'Sustain',
    ]);
    expect(
      content.getAllByRole('listitem').filter((li) => /^W\d/.test(li.textContent ?? '')),
    ).toHaveLength(12);
    expect(content.getByText('Your Reclaim Roadmap')).toBeVisible();
  });

  it('shows the week, the coach and a member quote', () => {
    renderWithClient(<CoachingPage cohort={COHORT} />);

    const week = within(screen.getByRole('region', { name: 'Two or three hours a week.' }));
    expect(week.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Group coaching',
      'Lesson & visual',
      'Experiment',
      'Check-in',
    ]);
    expect(screen.getByRole('heading', { level: 2, name: 'Dr. Dieter' })).toBeVisible();
    expect(screen.getByText(/Lost 35lbs, belly fat gone/)).toBeVisible();
    expect(screen.getByText('No specific result is promised.', { exact: false })).toBeVisible();
  });

  it('ends with the coaching questions, all closed', async () => {
    const user = userEvent.setup();
    renderWithClient(<CoachingPage cohort={COHORT} />);

    expect(screen.getByRole('button', { name: 'What results should I expect?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'Is the Fit Consultation fee credited?' }));
    expect(screen.getByText(/the \$149 comes off the price/)).toBeVisible();
  });
});
