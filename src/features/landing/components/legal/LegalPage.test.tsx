import { render, screen, within } from '@testing-library/react';

import { MEDICAL_DISCLAIMER } from '../../content/legal/medical-disclaimer';
import { PRIVACY_POLICY } from '../../content/legal/privacy';
import { TERMS_OF_USE } from '../../content/legal/terms';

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

  it.each([
    ['Terms of use', TERMS_OF_USE, '/terms', 11, /not an emergency service/],
    ['Medical disclaimer', MEDICAL_DISCLAIMER, '/medical-disclaimer', 8, /call or text 988/],
  ] as const)('shows the %s with its sections and warning', (title, doc, href, count, warning) => {
    render(<LegalPage doc={doc} currentHref={href} />);

    expect(screen.getByRole('heading', { level: 1, name: title })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(count);
    expect(screen.getByText(warning)).toBeVisible();
    expect(
      within(screen.getByRole('navigation', { name: 'Legal documents' })).getByRole('link', {
        current: 'page',
      }),
    ).toHaveAttribute('href', href);
  });

  it('links the terms to the other legal pages and the legal email', () => {
    render(<LegalPage doc={TERMS_OF_USE} currentHref="/terms" />);

    expect(screen.getByRole('link', { name: 'privacy policy' })).toHaveAttribute(
      'href',
      '/privacy',
    );
    expect(screen.getByRole('link', { name: 'medical disclaimer' })).toHaveAttribute(
      'href',
      '/medical-disclaimer',
    );
    expect(screen.getByRole('link', { name: 'legal@reclaim.example' })).toHaveAttribute(
      'href',
      'mailto:legal@reclaim.example',
    );
  });

  it('shows bold and italic words from the admin app', () => {
    render(
      <LegalPage
        doc={{
          ...PRIVACY_POLICY,
          sections: [
            {
              id: 'selling',
              title: 'Selling',
              blocks: [
                {
                  type: 'paragraph',
                  content: [
                    'We ',
                    { text: 'never', emphasis: 'strong' },
                    ' sell it, ',
                    { text: 'ever', emphasis: 'em' },
                    '.',
                  ],
                },
              ],
            },
          ],
        }}
        currentHref="/privacy"
      />,
    );

    expect(screen.getByText('never', { selector: 'strong' })).toBeVisible();
    expect(screen.getByText('ever', { selector: 'em' })).toBeVisible();
  });
});
