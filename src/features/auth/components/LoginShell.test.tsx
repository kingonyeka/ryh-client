import { render, screen } from '@testing-library/react';
import { useSelectedLayoutSegment } from 'next/navigation';

import { LoginShell } from './LoginShell';

jest.mock('next/navigation', () => ({ useSelectedLayoutSegment: jest.fn() }));

const mockSegment = jest.mocked(useSelectedLayoutSegment);

function renderShell(segment: string | null) {
  mockSegment.mockReturnValue(segment);
  render(
    <LoginShell>
      <h1>Log in</h1>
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
    [null, 'Reclaim Your Health · Member log in'],
    ['forgot-password', 'Reclaim Your Health · Reset password'],
    ['auth', 'Reclaim Your Health · Reset password'],
  ])('labels the footer for the %p pages', (segment, footer) => {
    renderShell(segment);

    expect(screen.getByRole('contentinfo')).toHaveTextContent(footer);
  });
});
