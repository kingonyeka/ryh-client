import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Checkbox } from './Checkbox';

describe('Checkbox', () => {
  it('is labelled and toggles when the label is clicked', async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Keep me logged in" />);

    const checkbox = screen.getByRole('checkbox', { name: 'Keep me logged in' });
    expect(checkbox).not.toBeChecked();

    await user.click(screen.getByText('Keep me logged in'));
    expect(checkbox).toBeChecked();

    await user.keyboard(' ');
    expect(checkbox).not.toBeChecked();
  });

  it('links its hint and error to the checkbox and marks it invalid', () => {
    render(
      <Checkbox
        label="I agree to the terms"
        hint="You can read them first."
        error="Tick this box to continue."
      />,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'I agree to the terms' });
    expect(checkbox).toHaveAttribute('aria-invalid', 'true');
    expect(checkbox).toHaveAccessibleDescription(
      'You can read them first. Tick this box to continue.',
    );
  });

  it('keeps a provided id and an external description, and is valid without an error', () => {
    render(
      <>
        <p id="extra">Only on this device.</p>
        <Checkbox label="Remember me" id="remember" aria-describedby="extra" />
      </>,
    );

    const checkbox = screen.getByRole('checkbox', { name: 'Remember me' });
    expect(checkbox).toHaveAttribute('id', 'remember');
    expect(checkbox).toHaveAccessibleDescription('Only on this device.');
    expect(checkbox).not.toHaveAttribute('aria-invalid');
  });
});
