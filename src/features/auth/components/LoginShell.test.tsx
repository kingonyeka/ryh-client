import { render, screen } from '@testing-library/react';
import { useSelectedLayoutSegments } from 'next/navigation';

import { AuthCard } from '@/components/ui/AuthCard';

import { LoginShell } from './LoginShell';

jest.mock('next/navigation', () => ({
  useSelectedLayoutSegments: jest.fn(),
  usePathname: () => '/login',
}));

const mockSegments = jest.mocked(useSelectedLayoutSegments);

function renderShell(path: string) {
  mockSegments.mockReturnValue(path === '' ? [] : path.split('/'));
  render(
    <LoginShell>
      <AuthCard eyebrow={['Log in']} title="Log in" />
    </LoginShell>,
  );
}

describe('LoginShell', () => {
  it('shows the welcome-back panel with what is waiting inside', () => {
    renderShell('login');

    expect(screen.getByText('Good to see you again.')).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Waiting for you inside' });
    expect(list).toHaveTextContent('Your next consultation');
    expect(list).toHaveTextContent('Reports and test results');
    expect(list).toHaveTextContent('Your plan and courses');
    // The first item stands out like sign-up's current step, without being called a step.
    const [first] = screen.getAllByRole('listitem');
    expect(first).toHaveClass('bg-brand-raised');
    expect(first).not.toHaveAttribute('aria-current');
  });

  it('says goodbye beside a closing account, with no HIPAA claim (DA·04)', () => {
    renderShell('account-closing');

    expect(screen.getByText('See you again')).toBeInTheDocument();
    expect(screen.getByRole('list', { name: /^Your account is closing/ })).toHaveTextContent(
      'Your next consultation',
    );
    expect(screen.queryByText('Good to see you again.')).not.toBeInTheDocument();
    expect(screen.queryByText(/HIPAA/i)).not.toBeInTheDocument();
  });

  it('links new members to sign-up', () => {
    renderShell('login');

    expect(screen.getByRole('link', { name: 'New to Reclaim? Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    );
  });

  it.each([
    ['login', 'Reclaim Your Health · Member log in'],
    ['login/link-sent', 'Reclaim Your Health · Member log in'],
    ['', 'Reclaim Your Health · Member log in'],
    ['auth/sign-in-link', 'Reclaim Your Health · Member log in'],
    ['forgot-password', 'Reclaim Your Health · Reset password'],
    ['forgot-password/sent', 'Reclaim Your Health · Reset password'],
    ['auth/reset-password', 'Reclaim Your Health · Reset password'],
  ])('labels the footer for the %p pages', (path, footer) => {
    renderShell(path);

    expect(screen.getByRole('contentinfo')).toHaveTextContent(footer);
  });
});
