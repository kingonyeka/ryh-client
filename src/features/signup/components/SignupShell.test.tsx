import { render, screen } from '@testing-library/react';

import { SignupCard } from './SignupCard';
import { SignupShell } from './SignupShell';
import { SocialSignupButtons } from './SocialSignupButtons';

jest.mock('next/navigation', () => ({ useSelectedLayoutSegment: () => null }));

describe('SignupShell with a signup card', () => {
  beforeEach(() => {
    render(
      <SignupShell>
        <SignupCard
          eyebrow={['Step 1 of 3', 'Your details']}
          title="Create your account"
          description="Sign up with Google or Apple, or use your email and mobile number."
        >
          <SocialSignupButtons />
        </SignupCard>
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
    const eyebrow = screen.getByText('Step 1 of 3', { exact: false });

    expect(eyebrow).toHaveTextContent('Step 1 of 3 · Your details');
    expect(eyebrow.querySelector('[aria-hidden="true"]')).toHaveTextContent('·');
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

  it('offers Google and Apple sign-up buttons', () => {
    expect(screen.getByRole('button', { name: 'Sign up with Google' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Sign up with Apple' })).toBeVisible();
  });
});
