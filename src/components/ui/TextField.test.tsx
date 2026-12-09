import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { MailIcon } from './icons';
import { TextField } from './TextField';

describe('TextField', () => {
  it('labels the input and accepts typing', async () => {
    const user = userEvent.setup();
    render(<TextField label="Full name" />);

    const input = screen.getByLabelText('Full name');
    await user.type(input, 'Jane Test');

    expect(input).toHaveValue('Jane Test');
  });

  it('links the hint to the input', () => {
    render(<TextField label="Full name" hint="Use the name you'd like your team to see." />);

    expect(screen.getByLabelText('Full name')).toHaveAccessibleDescription(
      "Use the name you'd like your team to see.",
    );
  });

  it('marks the input invalid and describes it with the error', () => {
    render(
      <TextField
        label="Email address"
        type="email"
        leadingIcon={<MailIcon />}
        hint="We'll email you a code."
        error="Enter a valid email address."
      />,
    );

    const input = screen.getByLabelText('Email address');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription(
      "We'll email you a code. Enter a valid email address.",
    );
  });

  it('can be disabled and then ignores typing', async () => {
    const user = userEvent.setup();
    render(<TextField label="Email address" defaultValue="test@example.com" disabled />);

    const input = screen.getByLabelText('Email address');
    await user.type(input, 'x');

    expect(input).toBeDisabled();
    expect(input).toHaveValue('test@example.com');
  });

  it('is not marked invalid without an error', () => {
    render(<TextField label="Mobile number" />);

    expect(screen.getByLabelText('Mobile number')).not.toHaveAttribute('aria-invalid');
  });

  it('uses a provided id and keeps an external description', () => {
    render(
      <>
        <p id="extra">Texts can take a minute.</p>
        <TextField label="Mobile number" id="phone" aria-describedby="extra" />
      </>,
    );

    const input = screen.getByLabelText('Mobile number');
    expect(input).toHaveAttribute('id', 'phone');
    expect(input).toHaveAccessibleDescription('Texts can take a minute.');
  });

  it('shows a unit at the edge of the field and reads it with the field', () => {
    render(<TextField label="Height" suffix="cm" hint="A rough number is fine." />);

    const input = screen.getByLabelText('Height');
    expect(screen.getByText('cm')).toBeInTheDocument();
    expect(input).toHaveAccessibleDescription('cm A rough number is fine.');
  });
});
