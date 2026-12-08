import { render, screen } from '@testing-library/react';

import { AuthCard } from './AuthCard';
import { AuthFrame } from './AuthFrame';
import { AuthSidePanel } from './AuthSidePanel';
import { NumberedList } from './NumberedList';

const ITEMS = [
  { number: '01', title: 'Your next consultation', description: 'Join or reschedule.' },
  { number: '02', title: 'Reports and test results', description: 'Ready to read.' },
];

function renderFrame() {
  render(
    <AuthFrame
      sidePanel={
        <AuthSidePanel
          tone="brand-deep"
          eyebrow="Welcome back"
          tagline="Good to see you again."
          intro="Log in to see your consultations."
          listLabelId="panel-label"
          listLabel="Waiting for you inside"
        >
          <NumberedList items={ITEMS} labelledBy="panel-label" />
        </AuthSidePanel>
      }
      topLink={{ href: '/signup', label: 'New to Reclaim? Create an account' }}
      footer={['Reclaim Your Health', 'Member log in']}
    >
      <AuthCard eyebrow={['Log in', 'Reset password']} separator="/" title="Reset your password" />
    </AuthFrame>,
  );
}

describe('AuthFrame with side panel and card', () => {
  it('puts the card title in the main landmark as the only h1', () => {
    renderFrame();

    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Reset your password' }),
    );
    expect(screen.getAllByRole('heading')).toHaveLength(1);
  });

  it('shows the top link, the footer and links the logo home', () => {
    renderFrame();

    expect(screen.getByRole('link', { name: 'New to Reclaim? Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    );
    // Below 1200px the same switch sits under the card: the question, then the link.
    const bottomLink = screen.getByRole('link', { name: 'Create an account' });
    expect(bottomLink).toHaveAttribute('href', '/signup');
    expect(bottomLink.parentElement).toHaveTextContent('New to Reclaim? Create an account');
    expect(bottomLink.parentElement).toHaveClass('lg:hidden');
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Reclaim Your Health · Member log in',
    );
    for (const logo of screen.getAllByRole('link', { name: 'Reclaim Your Health' })) {
      expect(logo).toHaveAttribute('href', '/');
    }
  });

  it('joins eyebrow parts with the chosen separator, hidden from screen readers', () => {
    renderFrame();

    const eyebrow = screen.getByText('Reset password').closest('p');
    expect(eyebrow).toHaveTextContent('Log in / Reset password');
    expect(eyebrow?.querySelector('[aria-hidden="true"]')).toHaveTextContent('/');
  });

  it('names the side-panel list from its label and marks no row as current', () => {
    renderFrame();

    const list = screen.getByRole('list', { name: 'Waiting for you inside' });
    expect(list).toHaveTextContent('Your next consultation');
    expect(
      screen.getAllByRole('listitem').filter((item) => item.hasAttribute('aria-current')),
    ).toHaveLength(0);
  });
});

describe('NumberedList', () => {
  it('marks only the active row as the current step', () => {
    render(
      <>
        <p id="steps">Steps</p>
        <NumberedList items={ITEMS} activeIndex={1} labelledBy="steps" />
      </>,
    );

    const current = screen
      .getAllByRole('listitem')
      .filter((item) => item.getAttribute('aria-current') === 'step');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent('Reports and test results');
  });
});
