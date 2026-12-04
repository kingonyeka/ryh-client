import { render, screen } from '@testing-library/react';

import { ClosingCta } from './ClosingCta';

describe('ClosingCta', () => {
  it('repeats the promise with the assessment (coming soon) and a way to the program', () => {
    render(<ClosingCta />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Start with what your body is telling you.' }),
    ).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Take the free assessment (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.getByRole('link', { name: 'See the 12-week program' })).toHaveAttribute(
      'href',
      '/coaching',
    );
  });
});
