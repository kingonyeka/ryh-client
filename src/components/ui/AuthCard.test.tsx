import { render, screen } from '@testing-library/react';

import { AuthCard } from './AuthCard';

describe('AuthCard', () => {
  it('shows a step bar with the steps done so far filled in', () => {
    render(
      <AuthCard
        eyebrow={['Step 2 of 3', "Verify it's you"]}
        progress={{ current: 2, total: 3 }}
        title="Enter your code"
      />,
    );

    const bar = screen.getByTestId('step-progress');
    expect(bar).toHaveAttribute('aria-hidden', 'true');
    expect(Array.from(bar.children).map((segment) => segment.className)).toEqual([
      expect.stringContaining('bg-primary'),
      expect.stringContaining('bg-primary'),
      expect.stringContaining('bg-border'),
    ]);
    expect(screen.getByText("Verify it's you")).toHaveClass('text-heading');
    expect(screen.getByRole('heading', { level: 1, name: 'Enter your code' })).toBeVisible();
  });

  it('links a breadcrumb part back and has no step bar by default', () => {
    render(
      <AuthCard
        eyebrow={[{ label: 'Log in', href: '/login' }, 'Reset password']}
        separator="/"
        title="Reset your password"
      />,
    );

    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute('href', '/login');
    expect(screen.queryByTestId('step-progress')).not.toBeInTheDocument();
  });
});
