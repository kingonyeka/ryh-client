import { screen, within } from '@testing-library/react';

import { renderWithClient } from '@/test/render';

import { MarketingHeader } from './MarketingHeader';

let mockPathname = '/';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

const NAV = [
  ['Home', '/'],
  ['About', '/about'],
  ['Coaching', '/coaching'],
  ['Courses', '/courses'],
  ['Products', '/products'],
  ['Contact', '/contact'],
];

describe('MarketingHeader', () => {
  beforeEach(() => {
    mockPathname = '/';
  });

  it('links home, to every public page and to sign in', () => {
    renderWithClient(<MarketingHeader />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    const links = within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(NAV);
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('announces Book a Consultation as coming soon', () => {
    renderWithClient(<MarketingHeader />);

    expect(
      screen.getByRole('button', { name: 'Book a Consultation (coming soon)' }),
    ).toHaveAttribute('aria-disabled', 'true');
  });

  it('marks only the current page', () => {
    mockPathname = '/about';
    renderWithClient(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'Coaching' })).not.toHaveAttribute('aria-current');
  });

  it('marks Home, and only Home, on the home page', () => {
    renderWithClient(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    const current = nav.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'));
    expect(current.map((link) => link.textContent)).toEqual(['Home']);
  });

  it('stays pinned to the top while the page scrolls', () => {
    renderWithClient(<MarketingHeader />);

    expect(screen.getByRole('banner')).toHaveClass('sticky', 'top-0');
  });
});
