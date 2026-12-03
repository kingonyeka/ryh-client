import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { FormEvent } from 'react';

import { PasswordField } from './PasswordField';

describe('PasswordField', () => {
  it('hides what is typed until the user asks to see it', async () => {
    const user = userEvent.setup();
    render(<PasswordField label="Password" />);

    const input = screen.getByLabelText('Password');
    const toggle = screen.getByRole('button', { name: 'Show password' });
    expect(input).toHaveAttribute('type', 'password');
    expect(toggle).toHaveAttribute('aria-pressed', 'false');
    expect(toggle).toHaveAttribute('aria-controls', input.id);

    await user.click(toggle);
    expect(input).toHaveAttribute('type', 'text');
    expect(toggle).toHaveAttribute('aria-pressed', 'true');

    await user.click(toggle);
    expect(input).toHaveAttribute('type', 'password');
  });

  it('names each toggle after its field and keeps a given id', () => {
    render(<PasswordField label="Confirm password" id="confirm" />);

    expect(screen.getByRole('button', { name: 'Show confirm password' })).toHaveAttribute(
      'aria-controls',
      'confirm',
    );
    expect(screen.getByLabelText('Confirm password')).toHaveAttribute('id', 'confirm');
  });

  it('does not submit a surrounding form when toggled', async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn((event: FormEvent) => event.preventDefault());
    render(
      <form onSubmit={handleSubmit}>
        <PasswordField label="Password" />
      </form>,
    );

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(handleSubmit).not.toHaveBeenCalled();
  });
});

describe('PasswordField without the lock', () => {
  it('drops the lock icon but keeps the show/hide button', () => {
    const { container } = render(<PasswordField label="Current password" hasLockIcon={false} />);

    expect(screen.getByRole('button', { name: 'Show current password' })).toBeVisible();
    // Only the eye icon is drawn.
    expect(container.querySelectorAll('svg')).toHaveLength(1);
  });
});
