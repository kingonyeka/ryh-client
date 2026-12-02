import { render, screen } from '@testing-library/react';

import { LoginShell } from './LoginShell';

describe('LoginShell', () => {
  beforeEach(() => {
    render(
      <LoginShell>
        <h1>Log in</h1>
      </LoginShell>,
    );
  });

  it('shows the welcome-back panel with what is waiting inside', () => {
    expect(screen.getByText('Good to see you again.')).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Waiting for you inside' });
    expect(list).toHaveTextContent('Your next consultation');
    expect(list).toHaveTextContent('Reports and test results');
    expect(list).toHaveTextContent('Your plan and courses');
  });

  it('links new members to sign-up and labels the footer as member log in', () => {
    expect(screen.getByRole('link', { name: 'New to Reclaim? Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    );
    expect(screen.getByRole('contentinfo')).toHaveTextContent(
      'Reclaim Your Health · Member log in',
    );
  });
});
