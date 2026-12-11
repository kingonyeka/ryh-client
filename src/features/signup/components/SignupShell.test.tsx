import { render, screen } from '@testing-library/react';

import { AuthCard } from '@/components/ui/AuthCard';
import { SocialButtons } from '@/components/ui/SocialButtons';

import { SignupShell } from './SignupShell';

jest.mock('next/navigation', () => ({
  useSelectedLayoutSegment: () => null,
  usePathname: () => '/signup',
}));

describe('SignupShell with a signup card', () => {
  beforeEach(() => {
    render(
      <SignupShell>
        <AuthCard
          eyebrow={['Step 1 of 3', 'Your details']}
          title="Create your account"
          description="Sign up with Google, or use your email and mobile number."
        >
          <SocialButtons verb="Sign up" />
        </AuthCard>
      </SignupShell>,
    );
  });

  it('puts the card title in the main landmark as the only h1', () => {
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Create your account' }),
    );
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('shows the step eyebrow with a separator that screen readers skip', () => {
    const eyebrow = screen.getByText('Step 1 of 3').closest('p');

    expect(eyebrow).toHaveTextContent('Step 1 of 3 · Your details');
    expect(eyebrow?.querySelector('[aria-hidden="true"]')).toHaveTextContent('·');
  });

  it('links to log in and home', () => {
    expect(screen.getByRole('link', { name: 'Already have an account? Log in' })).toHaveAttribute(
      'href',
      '/login',
    );
    expect(screen.getAllByRole('link', { name: 'Reclaim Your Health' })[0]).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('shows the Google sign-up button, not live yet, and no Apple button', () => {
    expect(screen.getByRole('button', { name: 'Sign up with Google (coming soon)' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Apple/ })).not.toBeInTheDocument();
  });
});
