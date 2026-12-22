import { render, screen } from '@testing-library/react';

import { ClosingCta } from './ClosingCta';

describe('ClosingCta', () => {
  it('repeats the promise with the assessment, and the community as coming soon', () => {
    render(<ClosingCta />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Start with what your body is telling you.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Take the free assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
    // No community link yet (user, 2026-12-22): it shows, but does nothing.
    expect(
      screen.getByRole('button', { name: 'Join our community (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('link', { name: /12-week program/ })).not.toBeInTheDocument();
  });
});
