import { render, screen } from '@testing-library/react';

import { usePrefersReducedMotion } from '@/hooks/usePrefersReducedMotion';

import { PageEntrance } from './PageEntrance';

let mockPathname = '/book/time';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));
jest.mock('@/hooks/usePrefersReducedMotion', () => ({ usePrefersReducedMotion: jest.fn() }));

const mockReducedMotion = jest.mocked(usePrefersReducedMotion);
const animate = jest.fn();

function renderPage() {
  const view = render(
    <PageEntrance className="flex-1">
      <p>Pick a time</p>
    </PageEntrance>,
  );
  const wrapper = screen.getByText('Pick a time').parentElement;
  if (!wrapper) throw new Error('No wrapper');
  wrapper.animate = animate;
  return { ...view, wrapper };
}

describe('PageEntrance', () => {
  beforeEach(() => {
    mockPathname = '/book/time';
    animate.mockReset();
    mockReducedMotion.mockReturnValue(false);
  });

  it('fades the first page in with CSS, without replaying it', () => {
    const { wrapper } = renderPage();

    expect(wrapper).toHaveClass('motion-safe:animate-page-in', 'flex-1');
    expect(animate).not.toHaveBeenCalled();
  });

  it('replays the entrance when the page changes, keeping what is inside mounted', () => {
    const { rerender, wrapper } = renderPage();
    const text = screen.getByText('Pick a time');

    mockPathname = '/book/details';
    rerender(
      <PageEntrance className="flex-1">
        <p>Pick a time</p>
      </PageEntrance>,
    );

    expect(animate).toHaveBeenCalledTimes(1);
    expect(screen.getByText('Pick a time')).toBe(text);
    expect(wrapper).toBeInTheDocument();
  });

  it('stays still for people who reduce motion', () => {
    mockReducedMotion.mockReturnValue(true);
    const { rerender } = renderPage();

    mockPathname = '/book/details';
    rerender(
      <PageEntrance className="flex-1">
        <p>Pick a time</p>
      </PageEntrance>,
    );

    expect(animate).not.toHaveBeenCalled();
  });
});
