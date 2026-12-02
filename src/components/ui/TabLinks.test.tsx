import { render, screen, within } from '@testing-library/react';

import { BellIcon, UserIcon } from '@/components/ui/icons';

import { TabLinks } from './TabLinks';

let mockPathname = '/profile';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

const ITEMS = [
  { href: '/profile', label: 'Profile', icon: UserIcon },
  { href: '/profile/notifications', label: 'Notifications', icon: BellIcon },
];

describe('TabLinks', () => {
  it('links to each tab inside a named navigation landmark', () => {
    render(<TabLinks label="Settings" items={ITEMS} />);

    const nav = screen.getByRole('navigation', { name: 'Settings' });
    expect(within(nav).getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
    expect(within(nav).getByRole('link', { name: 'Notifications' })).toHaveAttribute(
      'href',
      '/profile/notifications',
    );
  });

  it.each([
    ['/profile', 'Profile', 'Notifications'],
    ['/profile/notifications', 'Notifications', 'Profile'],
  ])('on %s marks only %s as the current page', (pathname, current, other) => {
    mockPathname = pathname;

    render(<TabLinks label="Settings" items={ITEMS} />);

    expect(screen.getByRole('link', { name: current })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: other })).not.toHaveAttribute('aria-current');
  });
});
