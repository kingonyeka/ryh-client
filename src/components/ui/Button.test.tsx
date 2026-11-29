import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Button } from './Button';

describe('Button', () => {
  it('runs onClick when pressed', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Send my code</Button>);

    await user.click(screen.getByRole('button', { name: 'Send my code' }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('defaults to type="button" so it never submits a form by accident', () => {
    render(<Button>Continue</Button>);

    expect(screen.getByRole('button', { name: 'Continue' })).toHaveAttribute('type', 'button');
  });

  it('shows the loading label, is busy and ignores clicks while loading', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(
      <Button isLoading loadingLabel="Sending…" onClick={handleClick}>
        Send my code
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Sending…' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('keeps its label while loading when no loading label is given', () => {
    render(<Button isLoading>Verify & continue</Button>);

    expect(screen.getByRole('button', { name: 'Verify & continue' })).toBeDisabled();
  });

  it('renders a leading icon next to the label', () => {
    render(
      <Button variant="outline" size="md" isFullWidth leadingIcon={<span data-testid="icon" />}>
        Sign up with Apple
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Sign up with Apple' })).toContainElement(
      screen.getByTestId('icon'),
    );
  });
});
