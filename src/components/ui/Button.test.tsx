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

  it('keeps its label, shows a spinner, is busy and ignores clicks while loading', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(
      <Button isLoading loadingLabel="Sending…" isFullWidth onClick={handleClick}>
        Send my code
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Send my code' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByTestId('button-spinner')).toBeInTheDocument();

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('announces the loading label only while loading', () => {
    const { rerender } = render(<Button loadingLabel="Sending…">Send my code</Button>);

    expect(screen.getByRole('status')).toBeEmptyDOMElement();

    rerender(
      <Button isLoading loadingLabel="Sending…">
        Send my code
      </Button>,
    );

    expect(screen.getByRole('status')).toHaveTextContent('Sending…');
  });

  it('has no status region or spinner when there is nothing to announce', () => {
    render(<Button>Verify & continue</Button>);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByTestId('button-spinner')).not.toBeInTheDocument();
  });

  it('can be disabled and then ignores clicks', async () => {
    const user = userEvent.setup();
    const handleClick = jest.fn();
    render(
      <Button variant="tertiary" size="sm" disabled onClick={handleClick}>
        Continue
      </Button>,
    );

    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toBeDisabled();
    expect(button).not.toHaveAttribute('aria-busy');

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it('renders a leading icon next to the label', () => {
    render(
      <Button variant="secondary" size="md" isFullWidth leadingIcon={<span data-testid="icon" />}>
        Sign up with Google
      </Button>,
    );

    expect(screen.getByRole('button', { name: 'Sign up with Google' })).toContainElement(
      screen.getByTestId('icon'),
    );
  });
});
