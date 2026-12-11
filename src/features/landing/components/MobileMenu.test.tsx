import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { MobileMenu } from './MobileMenu';

let mockPathname = '/courses';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

function menuButton() {
  return screen.getByRole('button', { name: 'Menu' });
}

async function openMenu() {
  const user = userEvent.setup();
  renderWithClient(
    <>
      <MobileMenu />
      <p>Page content</p>
    </>,
  );
  await user.click(menuButton());
  return user;
}

describe('MobileMenu', () => {
  beforeEach(() => {
    mockPathname = '/courses';
  });

  it('starts closed, with the links hidden', () => {
    renderWithClient(<MobileMenu />);

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(screen.queryByRole('navigation')).toBeNull();
    expect(screen.queryByRole('link')).toBeNull();
  });

  it('opens the links, Sign in and Book a Consultation, marking the current page', async () => {
    await openMenu();

    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getAllByRole('link').map((link) => link.textContent)).toEqual([
      'Home',
      'About',
      'Coaching',
      'Courses',
      'Products',
      'Contact',
    ]);
    expect(nav.getByRole('link', { name: 'Courses' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('link', { name: 'About' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
    expect(screen.getByRole('link', { name: 'Book a Consultation' })).toHaveAttribute(
      'href',
      '/book',
    );
  });

  it('closes on Esc and gives focus back to the menu button', async () => {
    const user = await openMenu();

    await user.tab();
    await user.keyboard('{Escape}');

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
    expect(menuButton()).toHaveFocus();
  });

  it('ignores other keys', async () => {
    const user = await openMenu();

    await user.keyboard('a');

    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');
  });

  it('closes on a click outside, but not on a click inside', async () => {
    const user = await openMenu();

    await user.click(screen.getByRole('navigation', { name: 'Main' }));
    expect(menuButton()).toHaveAttribute('aria-expanded', 'true');

    await user.click(screen.getByText('Page content'));
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes from the button and when a link is chosen', async () => {
    const user = await openMenu();

    await user.click(menuButton());
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');

    await user.click(menuButton());
    await user.click(screen.getByRole('link', { name: 'Sign in' }));
    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });

  it('closes when the page changes', async () => {
    const user = userEvent.setup();
    const { rerender } = renderWithClient(<MobileMenu />);
    await user.click(menuButton());

    mockPathname = '/about';
    rerender(<MobileMenu />);

    expect(menuButton()).toHaveAttribute('aria-expanded', 'false');
  });
});
