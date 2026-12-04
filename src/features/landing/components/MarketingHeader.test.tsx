import { render, screen, within } from '@testing-library/react';

import { MarketingHeader } from './MarketingHeader';

let mockPathname = '/';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

const NAV = [
  ['Coaching', '/coaching'],
  ['Courses', '/courses'],
  ['Products', '/products'],
  ['About', '/about'],
  ['Contact', '/contact'],
];

describe('MarketingHeader', () => {
  beforeEach(() => {
    mockPathname = '/';
  });

  it('links home, to every public page and to sign in', () => {
    render(<MarketingHeader />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    const links = within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(NAV);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('announces the assessment as coming soon', () => {
    render(<MarketingHeader />);

    expect(
      screen.getByRole('button', { name: 'Take the free assessment (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks only the current page', () => {
    mockPathname = '/about';
    render(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'Coaching' })).not.toHaveAttribute('aria-current');
  });

  it('marks nothing on the home page', () => {
    render(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    nav.getAllByRole('link').forEach((link) => expect(link).not.toHaveAttribute('aria-current'));
  });
});
