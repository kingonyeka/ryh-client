import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Switch } from './Switch';

describe('Switch', () => {
  it('is a named switch that reports the flipped value', async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const { rerender } = render(<Switch aria-label="SMS" isChecked={false} onChange={onChange} />);

    const control = screen.getByRole('switch', { name: 'SMS' });
    expect(control).not.toBeChecked();
    await user.click(control);
    expect(onChange).toHaveBeenLastCalledWith(true);

    rerender(<Switch aria-label="SMS" isChecked onChange={onChange} />);
    expect(control).toBeChecked();
    control.focus();
    await user.keyboard(' ');
    expect(onChange).toHaveBeenLastCalledWith(false);
  });

  it("can be locked on: still focusable and announced, but it won't change", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(<Switch aria-label="Email" isChecked isLocked onChange={onChange} />);

    const control = screen.getByRole('switch', { name: 'Email' });
    await user.click(control);

    expect(control).toHaveAttribute('aria-disabled', 'true');
    expect(control).toBeChecked();
    expect(onChange).not.toHaveBeenCalled();
  });
});
