import { render, screen, within } from '@testing-library/react';

import { markerPercent } from '../profile-levels';
import type { Profile } from '../schemas';
import { makeProfile } from '../test-data';

import { GoalReadiness } from './GoalReadiness';
import { ProfileSummary } from './ProfileSummary';

const LEVELS: Profile['level'][] = [
  {
    key: 'low',
    label: 'Low',
    title: 'Low metabolic-weight pattern',
    summary: 'Working well.',
    min: 0,
    max: 7,
  },
  {
    key: 'high',
    label: 'High',
    title: 'High metabolic-weight pattern',
    summary: 'Working against you.',
    min: 21,
    max: 32,
  },
];

function renderSummary(overrides: Partial<Profile> = {}) {
  const { score, maxScore, level, scale } = makeProfile(overrides);
  return render(<ProfileSummary score={score} maxScore={maxScore} level={level} scale={scale} />);
}

describe('ProfileSummary', () => {
  it('shows the score, level and where it sits on the scale', () => {
    renderSummary();

    expect(screen.getByText('14')).toBeInTheDocument();
    expect(screen.getByText('of 32')).toBeInTheDocument();
    expect(screen.getByText('Your level · Moderate')).toHaveClass('bg-warning-50');
    expect(
      screen.getByRole('heading', { level: 2, name: 'Moderate metabolic-weight pattern' }),
    ).toBeInTheDocument();

    const [wide, narrow] = screen.getAllByRole('list', { hidden: true, name: 'Pattern levels' });
    expect(within(wide!).getAllByRole('listitem', { hidden: true })).toHaveLength(4);
    expect(screen.getByText('You · 14').parentElement).toHaveStyle({
      left: `${markerPercent(makeProfile().scale, 14)}%`,
    });
    expect(within(narrow!).getByText(/· you, 14/)).toBeInTheDocument();
  });

  it.each(LEVELS)('colours the $label level', (level) => {
    renderSummary({ level, score: level.min });

    expect(screen.getByText(`Your level · ${level.label}`)).toHaveClass(
      level.key === 'low' ? 'bg-success-50' : 'bg-error-50',
    );
  });
});

describe('markerPercent', () => {
  const scale = makeProfile().scale;

  it('places the score inside its band, the bands being equal widths', () => {
    expect(markerPercent(scale, 0)).toBeCloseTo((0.5 / 8 / 4) * 100);
    expect(markerPercent(scale, 25)).toBeCloseTo(((3 + 4.5 / 12) / 4) * 100);
    expect(markerPercent(scale, 99)).toBeUndefined();
  });
});

describe('GoalReadiness', () => {
  it('shows the goal and how ready they are', () => {
    render(
      <GoalReadiness
        primaryGoal={{ key: 'more_energy', label: 'Have more energy' }}
        readiness={{ score: 4, label: 'Ready to change' }}
      />,
    );

    expect(screen.getByText('Have more energy')).toBeInTheDocument();
    expect(screen.getByText('Ready to change · 4 of 5')).toBeInTheDocument();
  });

  it('says when they are missing', () => {
    render(<GoalReadiness primaryGoal={null} readiness={null} />);

    expect(screen.getByText('Not answered')).toBeInTheDocument();
    expect(screen.getByText('Asked on your call')).toBeInTheDocument();
  });
});
