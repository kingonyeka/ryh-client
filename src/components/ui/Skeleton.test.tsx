import { render, screen } from '@testing-library/react';

import { Skeleton, SkeletonGroup, SkeletonText } from './Skeleton';

describe('Skeleton', () => {
  it('is a decorative shimmering block that takes its size from className', () => {
    const { container } = render(<Skeleton className="h-4 w-32" />);

    const block = container.firstElementChild;
    expect(block).toHaveAttribute('aria-hidden', 'true');
    expect(block).toHaveClass('h-4', 'w-32', 'shimmer', 'bg-skeleton');
  });

  it('uses a stronger grey on the page background and a navy one on navy panels', () => {
    const { container } = render(
      <>
        <Skeleton tone="page" />
        <Skeleton tone="brand" />
      </>,
    );

    const [onPage, onBrand] = Array.from(container.children);
    expect(onPage).toHaveClass('bg-skeleton-strong');
    expect(onBrand).toHaveClass('bg-skeleton-brand');
  });
});

describe('SkeletonText', () => {
  it('draws one line per row, the last one shorter', () => {
    const { container } = render(<SkeletonText lines={3} />);

    const lines = container.firstElementChild?.children ?? [];
    expect(lines).toHaveLength(3);
    expect(lines[2]).toHaveClass('w-3/5');
    expect(lines[0]).not.toHaveClass('w-3/5');
  });

  it('keeps a single line full width', () => {
    const { container } = render(<SkeletonText lines={1} />);

    expect(container.firstElementChild?.firstElementChild).not.toHaveClass('w-3/5');
  });
});

describe('SkeletonGroup', () => {
  it('tells screen readers what is loading', () => {
    render(
      <SkeletonGroup label="Loading your account">
        <Skeleton />
      </SkeletonGroup>,
    );

    expect(screen.getByRole('status', { name: 'Loading your account' })).toBeInTheDocument();
  });
});
