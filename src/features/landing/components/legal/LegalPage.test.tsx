import { render, screen, within } from '@testing-library/react';

import { PRIVACY_POLICY } from '../../content/legal/privacy';

import { LegalPage } from './LegalPage';

function renderPrivacy() {
  render(<LegalPage doc={PRIVACY_POLICY} currentHref="/privacy" />);
}

describe('LegalPage', () => {
  it('opens with the title, the date it was updated and the legal tabs', () => {
    renderPrivacy();

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Privacy policy' })).toBeVisible();
    expect(screen.getByText('Last updated 3 December 2026')).toBeVisible();
    const tabs = within(screen.getByRole('navigation', { name: 'Legal documents' }));
    expect(tabs.getByRole('link', { name: 'Privacy' })).toHaveAttribute('aria-current', 'page');
    expect(tabs.getByRole('link', { name: 'Medical disclaimer' })).toHaveAttribute(
      'href',
      '/medical-disclaimer',
    );
  });

  it('numbers every section and lists them all in the contents', () => {
    renderPrivacy();

    const titles = screen.getAllByRole('heading', { level: 2 }).map((h) => h.textContent);
    expect(titles).toHaveLength(10);
    expect(titles[0]).toBe('01Who we are');
    expect(titles[9]).toBe('10Changes and contact');
    const contents = screen.getAllByRole('navigation', { name: 'On this page' })[0]!;
    expect(within(contents).getByRole('link', { name: /Cookies/ })).toHaveAttribute(
      'href',
      '#cookies',
    );
    // Which one depends on the scroll position (useScrollSpy's own tests); exactly one is marked.
    expect(
      within(contents)
        .getAllByRole('link')
        .filter((link) => link.getAttribute('aria-current') === 'location'),
    ).toHaveLength(1);
  });

  it('shows lists, the warning note and links inside the text', () => {
    renderPrivacy();

    expect(screen.getByText('To bill you and prevent fraud.').closest('li')).toBeVisible();
    expect(screen.getByText(/We never sell your information/)).toBeVisible();
    expect(screen.getAllByRole('link', { name: 'privacy@reclaim.example' })[0]).toHaveAttribute(
      'href',
      'mailto:privacy@reclaim.example',
    );
    expect(screen.getByRole('link', { name: 'contact page' })).toHaveAttribute('href', '/contact');
  });

  it('ends with a way to contact the team', () => {
    renderPrivacy();

    expect(screen.getByText('Still have a question?')).toBeVisible();
    expect(screen.getByRole('link', { name: 'Contact us' })).toHaveAttribute('href', '/contact');
  });
});
