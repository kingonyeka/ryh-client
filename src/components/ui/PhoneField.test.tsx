import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';

import { PhoneField } from './PhoneField';

function Harness({ onValue }: { onValue: (value: string) => void }) {
  const [value, setValue] = useState('');
  return (
    <PhoneField
      label="Mobile phone"
      value={value}
      onValueChange={(next) => {
        setValue(next);
        onValue(next);
      }}
    />
  );
}

describe('PhoneField', () => {
  it('shows the "+" and hands back the number with it', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);
    const field = screen.getByRole('textbox', { name: 'Mobile phone' });

    expect(screen.getByText('+')).toBeVisible();
    expect(field).toHaveAttribute('type', 'tel');
    await user.type(field, '1 555');
    expect(field).toHaveValue('1 555');
    expect(onValue).toHaveBeenLastCalledWith('+1 555');
  });

  it('keeps one "+" when a full number is pasted, and empties to nothing', async () => {
    const user = userEvent.setup();
    const onValue = jest.fn();
    render(<Harness onValue={onValue} />);
    const field = screen.getByRole('textbox', { name: 'Mobile phone' });

    await user.click(field);
    await user.paste('+234 803 123 4567');
    expect(field).toHaveValue('234 803 123 4567');
    expect(onValue).toHaveBeenLastCalledWith('+234 803 123 4567');

    await user.clear(field);
    expect(onValue).toHaveBeenLastCalledWith('');
  });
});
