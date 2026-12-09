import { render, screen, within } from '@testing-library/react';

import type { Profile } from '../schemas';
import { makeProfile } from '../test-data';

import { DriverInsights } from './DriverInsights';
import { DriverRadar } from './DriverRadar';

const DRIVERS: Profile['drivers'] = [
  {
    key: 'belly_waist',
    label: 'Belly & waist',
    description: 'Weight settles around your middle.',
    score: 4.5,
    level: 'high',
  },
  {
    key: 'blood_sugar',
    label: 'Blood sugar',
    description: 'Energy dips after meals.',
    score: 3.5,
    level: 'notable',
  },
  {
    key: 'cravings',
    label: 'Cravings',
    description: 'Strong cravings most days.',
    score: 2,
    level: 'mild',
  },
  {
    key: 'energy_crashes',
    label: 'Energy crashes',
    description: 'Afternoon slumps.',
    score: 1,
    level: 'low',
  },
  {
    key: 'weight_history',
    label: 'Weight history',
    description: 'Past attempts.',
    score: 2,
    level: 'mild',
  },
  {
    key: 'life_stage',
    label: 'Life stage',
    description: 'Hormones and age.',
    score: 1.5,
    level: 'low',
  },
];

describe('DriverRadar', () => {
  it('labels each axis and sums the scores up for screen readers', () => {
    render(
      <DriverRadar
        drivers={DRIVERS.map(({ key, label, score }) => ({ key, label, score: score ?? 0 }))}
      />,
    );

    const radar = screen.getByRole('img', { name: /^Your driver scores:/ });
    expect(radar).toHaveAccessibleName(
      'Your driver scores: Belly & waist 4.5 of 5, Blood sugar 3.5 of 5, Cravings 2 of 5, Energy crashes 1 of 5, Weight history 2 of 5, Life stage 1.5 of 5.',
    );
    expect(screen.getByText('4.5 / 5')).toBeInTheDocument();
  });

  it('draws the profile from the scores, starting at the top, and the healthy range at 1.5', () => {
    render(
      <DriverRadar
        drivers={[
          { key: 'a', label: 'A', score: 5 },
          { key: 'b', label: 'B', score: 0 },
          { key: 'c', label: 'C', score: 0 },
          { key: 'd', label: 'D', score: 0 },
        ]}
      />,
    );

    const [top] = screen.getByTestId('radar-profile').getAttribute('points')!.split(' ');
    expect(top).toBe('50,20');
    const [healthyTop] = screen.getByTestId('radar-healthy').getAttribute('points')!.split(' ');
    expect(healthyTop).toBe('50,41');
  });
});

describe('DriverInsights', () => {
  it('shows the headline and a badge for each driver that stands out', () => {
    render(
      <DriverInsights
        drivers={DRIVERS}
        standsOut={{
          headline: 'Your weight is driven by belly fat, blood sugar and cravings.',
          drivers: ['belly_waist', 'blood_sugar', 'cravings', 'energy_crashes', 'missing'],
        }}
      />,
    );

    expect(
      screen.getByRole('heading', {
        name: 'Your weight is driven by belly fat, blood sugar and cravings.',
      }),
    ).toBeInTheDocument();
    expect(
      within(screen.getByRole('list', { name: 'Legend' })).getAllByRole('listitem'),
    ).toHaveLength(2);

    const rows = screen
      .getAllByRole('listitem')
      .filter((item) => item.textContent?.match(/High|Notable|Mild|Healthy/));
    expect(rows.map((row) => row.textContent)).toEqual([
      'Belly & waistWeight settles around your middle.High',
      'Blood sugarEnergy dips after meals.Notable',
      'CravingsStrong cravings most days.Mild',
      'Energy crashesAfternoon slumps.Healthy',
    ]);
    expect(screen.getByText('High')).toHaveClass('bg-error-50');
  });

  it('leaves drivers without a score off the radar', () => {
    const { drivers } = makeProfile();
    render(<DriverInsights drivers={drivers} standsOut={{ headline: 'Headline', drivers: [] }} />);

    expect(screen.getByRole('img')).toHaveAccessibleName(
      'Your driver scores: Belly & waist 4 of 5.',
    );
  });
});
