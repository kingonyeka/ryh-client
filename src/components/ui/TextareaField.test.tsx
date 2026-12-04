import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TextareaField } from './TextareaField';

describe('TextareaField', () => {
  it('is a labelled multi-line field', async () => {
    const user = userEvent.setup();
    render(<TextareaField label="Message" hint="Optional." />);

    const field = screen.getByRole('textbox', { name: 'Message' });
    expect(field).toHaveAccessibleDescription('Optional.');
    await user.type(field, 'Hello{Enter}there');
    expect(field).toHaveValue('Hello\nthere');
  });

  it('marks itself invalid with an error', () => {
    render(<TextareaField label="Message" error="Too long." />);

    const field = screen.getByRole('textbox', { name: 'Message' });
    expect(field).toHaveAttribute('aria-invalid', 'true');
    expect(field).toHaveAccessibleDescription('Too long.');
  });
});
