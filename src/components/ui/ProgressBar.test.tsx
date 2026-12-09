import { render, screen } from '@testing-library/react';

import { ProgressBar } from './ProgressBar';

describe('ProgressBar', () => {
  it('reports its value and fills to match', () => {
    render(<ProgressBar value={3} max={6} label="Progress" valueText="Question 3 of 6" />);

    const bar = screen.getByRole('progressbar', { name: 'Progress' });
    expect(bar).toHaveAttribute('aria-valuenow', '3');
    expect(bar).toHaveAttribute('aria-valuemax', '6');
    expect(bar).toHaveAttribute('aria-valuetext', 'Question 3 of 6');
    expect(bar.firstElementChild).toHaveStyle({ width: '50%' });
  });

  it('stays within 0–100% and copes with an empty max', () => {
    const { rerender } = render(<ProgressBar value={9} max={6} label="Progress" />);
    expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({ width: '100%' });

    rerender(<ProgressBar value={1} max={0} label="Progress" />);
    expect(screen.getByRole('progressbar').firstElementChild).toHaveStyle({ width: '0%' });
  });
});
