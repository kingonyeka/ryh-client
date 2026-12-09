import { render, screen } from '@testing-library/react';

import { ScoreRing } from './ScoreRing';

const RADIUS = 46; // 50 − thickness 8 / 2
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function arcOffset() {
  return Number(screen.getByTestId('score-ring-arc').getAttribute('stroke-dashoffset'));
}

describe('ScoreRing', () => {
  it('fills to value/max and shows what is in the middle', () => {
    render(
      <ScoreRing value={8} max={32}>
        <span>8</span>
      </ScoreRing>,
    );

    expect(screen.getByText('8')).toBeInTheDocument();
    expect(arcOffset()).toBeCloseTo(CIRCUMFERENCE * 0.75);
  });

  it('stays between empty and full', () => {
    const { rerender } = render(<ScoreRing value={40} max={32} />);
    expect(arcOffset()).toBeCloseTo(0);

    rerender(<ScoreRing value={3} max={0} />);
    expect(arcOffset()).toBeCloseTo(CIRCUMFERENCE);
  });
});
