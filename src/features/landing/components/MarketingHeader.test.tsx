import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { MarketingHeader } from './MarketingHeader';

let mockPathname = '/';

jest.mock('next/navigation', () => ({ usePathname: () => mockPathname }));

const NAV = [
  ['Home', '/'],
  ['About', '/about'],
  ['Courses', '/courses'],
  ['Products', '/products'],
  ['Contact', '/contact'],
  ['Blog', '/blog'],
];

describe('MarketingHeader', () => {
  beforeEach(() => {
    mockPathname = '/';
  });

  it('links home, to every public page and to sign in', async () => {
    renderWithClient(<MarketingHeader />);

    expect(screen.getByRole('banner')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    const links = within(screen.getByRole('navigation', { name: 'Main' })).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual(NAV);
    // The account check answers first (signed out here); until then the button shimmers.
    expect(await screen.findByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/login');
  });

  it('links Book a Consultation to booking', () => {
    renderWithClient(<MarketingHeader />);

    expect(screen.getAllByRole('link', { name: 'Book a Consultation' })[0]).toHaveAttribute(
      'href',
      '/book?only=consultations',
    );
  });

  it('marks only the current page', () => {
    mockPathname = '/about';
    renderWithClient(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    expect(nav.getByRole('link', { name: 'About' })).toHaveAttribute('aria-current', 'page');
    expect(nav.getByRole('button', { name: 'Services' })).not.toHaveAttribute('aria-current');
  });

  it('marks Home, and only Home, on the home page', () => {
    renderWithClient(<MarketingHeader />);

    const nav = within(screen.getByRole('navigation', { name: 'Main' }));
    const current = nav.getAllByRole('link').filter((link) => link.hasAttribute('aria-current'));
    expect(current.map((link) => link.textContent)).toEqual(['Home']);
  });

  describe('Services (WEB·S1)', () => {
    const services = () => screen.getByRole('button', { name: 'Services' });

    beforeEach(() =>
      jest.useFakeTimers({ now: new Date('2026-12-15T12:00:00Z'), advanceTimers: true }),
    );
    afterEach(() => jest.useRealTimers());

    function open() {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      renderWithClient(<MarketingHeader />);
      return user.click(services()).then(() => user);
    }

    it('opens the three services, the assessment and the care team', async () => {
      await open();

      expect(services()).toHaveAttribute('aria-expanded', 'true');
      const links = [
        ['Book a 30-min call', '/book/time?type=fit'],
        ['Book a 75-min session', '/book/time?type=strategy'],
        ['See the program', '/coaching'],
        // Its Back returns to the page the menu was opened on.
        ['Join the program', '/enroll/cohort?from=%2F'],
        ['Take the free assessment', '/assessment'],
        ['Questions? Contact the care team', '/contact'],
      ];
      links.forEach(([name, href]) =>
        expect(screen.getByRole('link', { name })).toHaveAttribute('href', href),
      );
      const program = screen
        .getByRole('heading', { name: '12-Week Metabolic Reset' })
        .closest('li');
      expect(program).toHaveTextContent('January cohort');
      expect(program).toHaveTextContent('$1,497or 3 × $549');
      expect(screen.getByText('$149')).toBeVisible();
      expect(screen.getByText('$397')).toBeVisible();
    });

    it('closes from the button, with Esc, and when a service is chosen', async () => {
      const user = await open();
      await user.click(services());
      expect(services()).toHaveAttribute('aria-expanded', 'false');

      await user.click(services());
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('link', { name: 'See the program' })).not.toBeInTheDocument();
      expect(services()).toHaveFocus();

      await user.click(services());
      await user.click(screen.getByRole('link', { name: 'See the program' }));
      expect(services()).toHaveAttribute('aria-expanded', 'false');
    });

    it('closes when Tab moves on to the next page link', async () => {
      const user = await open();
      screen.getByRole('link', { name: 'Questions? Contact the care team' }).focus();
      expect(services()).toHaveAttribute('aria-expanded', 'true');
      await user.tab();
      expect(screen.getByRole('link', { name: 'Courses' })).toHaveFocus();
      expect(services()).toHaveAttribute('aria-expanded', 'false');
    });

    it("is the current item on the program's page", () => {
      mockPathname = '/coaching';
      renderWithClient(<MarketingHeader />);
      expect(services()).toHaveAttribute('aria-current', 'true');
    });
  });

  it('stays pinned to the top while the page scrolls', () => {
    renderWithClient(<MarketingHeader />);

    expect(screen.getByRole('banner')).toHaveClass('sticky', 'top-0');
  });
});
