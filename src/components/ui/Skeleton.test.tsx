import { render, screen } from '@testing-library/react';

import { PageLoader } from './PageLoader';
import { Skeleton } from './Skeleton';

describe('Skeleton', () => {
  it('is a decorative placeholder that takes its size from className', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);

    const block = container.firstElementChild;
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block).toHaveClass('h-4', 'w-32', 'motion-safe:animate-pulse');
  });
});

describe('PageLoader', () => {
  it('tells screen readers the page is loading', () => {
    render(<PageLoader />);

    expect(screen.getByRole('status')).toHaveTextContent('Loading…');
  });
});
