import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { OtpInput } from './OtpInput';

const LENGTH = 6;

function Harness({
  hasError = false,
  isDisabled = false,
}: {
  hasError?: boolean;
  isDisabled?: boolean;
}) {
  const [value, setValue] = useState<string[]>(Array.from({ length: LENGTH }, () => ''));
  return (
    <>
      <p id="code-label">Verification code</p>
      <p id="code-hint">Use the latest code.</p>
      <OtpInput
        id="code"
        value={value}
        onChange={setValue}
        labelledBy="code-label"
        describedBy="code-hint"
        hasError={hasError}
        isDisabled={isDisabled}
      />
      <output data-testid="value">{value.join('')}</output>
    </>
  );
}

function box(position: number) {
  return screen.getByRole('textbox', { name: `Digit ${position} of ${LENGTH}` });
}

function currentValue() {
  return screen.getByTestId('value').textContent;
}

describe('OtpInput', () => {
  it('is a labelled, described group of numeric boxes', () => {
    render(<Harness />);

    const group = screen.getByRole('group', { name: 'Verification code' });
    expect(group).toHaveAccessibleDescription('Use the latest code.');
    expect(screen.getAllByRole('textbox')).toHaveLength(LENGTH);
    expect(box(1)).toHaveAttribute('inputmode', 'numeric');
    expect(box(1)).toHaveAttribute('autocomplete', 'one-time-code');
    expect(box(1)).toHaveAttribute('id', 'code');
  });

  it('moves to the next box as digits are typed and ignores letters', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(box(1));
    await user.keyboard('4a8');

    expect(currentValue()).toBe('48');
    expect(box(3)).toHaveFocus();
  });

  it('replaces the digit in a box that already has one', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(box(1));
    await user.keyboard('12');

    await user.click(box(1));
    await user.keyboard('9');

    expect(currentValue()).toBe('92');
  });

  it('types a whole code again over a wrong one, digits that match included', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(box(1));
    await user.keyboard('111111');

    await user.click(box(1));
    await user.keyboard('482916');

    expect(currentValue()).toBe('482916');
    expect(box(6)).toHaveFocus();
  });

  it('keeps the newly typed digit when a filled box receives two characters', () => {
    render(<Harness />);
    fireEvent.change(box(1), { target: { value: '1' } });
    fireEvent.change(box(1), { target: { value: '19' } });

    expect(currentValue()).toBe('9');
  });

  it('fills every box from a pasted code and keeps only digits', async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(box(1));
    await user.paste('482 916');

    expect(currentValue()).toBe('482916');
    expect(box(6)).toHaveFocus();
  });

  it('fills the boxes when the browser autofills the whole code into the first box', () => {
    render(<Harness />);

    fireEvent.change(box(1), { target: { value: '482916' } });

    expect(currentValue()).toBe('482916');
  });

  it('clears a box when its digit is deleted', () => {
    render(<Harness />);
    fireEvent.change(box(1), { target: { value: '48' } });

    fireEvent.change(box(2), { target: { value: '' } });

    expect(currentValue()).toBe('4');
  });

  it('goes back and clears the previous digit on Backspace in an empty box', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(box(1));
    await user.keyboard('48');

    await user.keyboard('{Backspace}');

    expect(currentValue()).toBe('4');
    expect(box(2)).toHaveFocus();
  });

  it('moves between boxes with the arrow keys', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(box(3));

    await user.keyboard('{ArrowRight}');
    expect(box(4)).toHaveFocus();

    await user.keyboard('{ArrowLeft}{ArrowLeft}');
    expect(box(2)).toHaveFocus();
  });

  it('marks every box invalid when the code is wrong', () => {
    render(<Harness hasError />);

    screen.getAllByRole('textbox').forEach((input) => {
      expect(input).toHaveAttribute('aria-invalid', 'true');
    });
  });

  it('ignores typing while disabled', async () => {
    const user = userEvent.setup();
    render(<Harness isDisabled />);

    await user.type(box(1), '4');

    expect(box(1)).toBeDisabled();
    expect(currentValue()).toBe('');
  });
});
