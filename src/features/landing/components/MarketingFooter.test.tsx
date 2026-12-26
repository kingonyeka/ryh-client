import { render, screen, within } from '@testing-library/react';

import { MarketingFooter } from './MarketingFooter';

describe('MarketingFooter', () => {
  it('links home and to every public page, grouped under headings', () => {
    render(<MarketingFooter />);

    const footer = within(screen.getByRole('contentinfo'));
    expect(footer.getByRole('link', { name: 'Reclaim Your Health' })).toHaveAttribute('href', '/');
    expect(footer.getAllByRole('heading', { level: 2 }).map((h) => h.textContent)).toEqual([
      'Services',
      'Courses',
      'Company',
      'Legal',
    ]);
    const links = within(footer.getByRole('navigation', { name: 'Footer' })).getAllByRole('link');
    expect(links.map((link) => [link.textContent, link.getAttribute('href')])).toEqual([
      ['30-min Fit Consultation', '/#consultations'],
      ['75-min Strategy Session', '/#consultations'],
      ['12-Week Metabolic Reset', '/coaching'],
      ['Complete Metabolic Course', '/courses'],
      ['Stubborn Weight Masterclass', '/courses'],
      ['All courses', '/courses'],
      ['About', '/about'],
      ['Our physician', '/about#physician'],
      ['Blog', '/blog'],
      ['Contact', '/contact'],
      ['Privacy', '/privacy'],
      ['Terms', '/terms'],
      ['Medical disclaimer', '/medical-disclaimer'],
    ]);
  });

  it('shows the social profiles, not yet as links', () => {
    render(<MarketingFooter />);

    const socials = within(screen.getByRole('list', { name: 'Social media (coming soon)' }));
    expect(socials.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'TikTok',
      'YouTube',
      'Instagram',
      'Facebook',
    ]);
    expect(socials.queryByRole('link')).not.toBeInTheDocument();
  });

  it('describes the service and hides the decorative wordmark from screen readers', () => {
    const { container } = render(<MarketingFooter />);

    expect(screen.getByText(/Physician-led metabolic health/)).toBeVisible();
    expect(container.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
  });

  it('links the social profiles the admin app has, in a new tab', () => {
    render(
      <MarketingFooter
        socials={[
          { id: 'tiktok', label: 'TikTok' },
          { id: 'instagram', label: 'Instagram', href: 'https://instagram.com/reclaim' },
        ]}
      />,
    );

    const social = within(screen.getByRole('list', { name: 'Social media' }));
    expect(social.getByRole('link', { name: 'Instagram (opens in a new tab)' })).toHaveAttribute(
      'href',
      'https://instagram.com/reclaim',
    );
    expect(social.getAllByRole('link')).toHaveLength(1);
    expect(social.getByText('TikTok')).toBeInTheDocument();
  });
});
