import { render, screen } from '@testing-library/react';

import { ClosingCta } from './ClosingCta';

describe('ClosingCta', () => {
  it('repeats the promise with the assessment and the community', () => {
    render(<ClosingCta />);

    expect(
      screen.getByRole('heading', { level: 2, name: 'Start with what your body is telling you.' }),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Take the free assessment' })).toHaveAttribute(
      'href',
      '/assessment',
    );
    expect(screen.getByRole('link', { name: 'Join our community' })).toHaveAttribute(
      'href',
      'https://community.reclaimyourhealth.us/',
    );
    expect(screen.queryByRole('link', { name: /12-week program/ })).not.toBeInTheDocument();
  });
});
