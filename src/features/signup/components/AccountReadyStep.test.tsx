import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useEffect } from 'react';

import { ToastProvider } from '@/components/ui/ToastProvider';

import { useSignup } from '../hooks/useSignup';
import { AccountReadyStep } from './AccountReadyStep';
import { SignupProvider } from './SignupProvider';

jest.mock('next/navigation', () => ({
  redirect: (path: string) => {
    throw new Error(`NEXT_REDIRECT ${path}`);
  },
}));

// Puts the finished sign-up in context, like arriving from /signup/password.
function ArrivedFromPassword() {
  const { state, update } = useSignup();
  useEffect(() => update({ firstName: 'Jane', email: 'test@example.com' }), [update]);
  return state.firstName ? <AccountReadyStep /> : null;
}

async function renderStep() {
  render(
    <ToastProvider>
      <SignupProvider>
        <ArrivedFromPassword />
      </SignupProvider>
    </ToastProvider>,
  );
  await screen.findByRole('heading', { level: 1 });
}

describe('AccountReadyStep', () => {
  it('sends the user back to step 1 without a finished sign-up (refresh or direct visit)', () => {
    jest.spyOn(console, 'error').mockImplementation(() => {});

    expect(() =>
      render(
        <ToastProvider>
          <SignupProvider>
            <AccountReadyStep />
          </SignupProvider>
        </ToastProvider>,
      ),
    ).toThrow('NEXT_REDIRECT /signup');

    jest.mocked(console.error).mockRestore();
  });

  it('greets the patient by first name and confirms the account', async () => {
    await renderStep();

    expect(screen.getByRole('heading', { level: 1, name: 'You’re all set, Jane' })).toBeVisible();
    // Two status regions on the page: the success box and the (empty) toast region.
    const statuses = screen.getAllByRole('status');
    expect(
      statuses.find((status) => status.textContent?.includes('Account created')),
    ).toBeVisible();
    expect(screen.getByRole('heading', { level: 2, name: "What's next" })).toBeVisible();
    // Signed up without a phone (it's optional), so only the email was verified.
    expect(screen.getByText('Email verified and your password is set.')).toBeVisible();
  });

  it('links to the dashboard and queues the welcome toast for it', async () => {
    const user = userEvent.setup();
    await renderStep();

    const link = screen.getByRole('link', { name: 'Go to my dashboard' });
    expect(link).toHaveAttribute('href', '/home');

    // jsdom can't navigate; the click still runs the handler that queues the toast.
    link.addEventListener('click', (event) => event.preventDefault());
    await user.click(link);

    expect(screen.getAllByRole('status').at(-1)).toHaveTextContent('Welcome to Reclaim, Jane');
  });
});
