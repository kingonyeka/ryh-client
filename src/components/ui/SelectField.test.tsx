import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SelectField } from './SelectField';

const OPTIONS = [
  { value: 'a', label: 'Apples' },
  { value: 'b', label: 'Bananas' },
];

describe('SelectField', () => {
  it('starts on the placeholder and lets you choose an option', async () => {
    const user = userEvent.setup();
    render(
      <SelectField label="Fruit" options={OPTIONS} placeholder="Choose a fruit" defaultValue="" />,
    );

    const select = screen.getByRole('combobox', { name: 'Fruit' });
    expect(select).toHaveValue('');
    expect(screen.getByRole('option', { name: 'Choose a fruit' })).toBeDisabled();
    await user.selectOptions(select, 'Bananas');
    expect(select).toHaveValue('b');
  });

  it('describes itself with its hint and error', () => {
    render(
      <SelectField label="Fruit" options={OPTIONS} hint="Pick one." error="Choose a fruit." />,
    );

    const select = screen.getByRole('combobox', { name: 'Fruit' });
    expect(select).toHaveAccessibleDescription('Pick one. Choose a fruit.');
    expect(select).toHaveAttribute('aria-invalid', 'true');
  });
});
