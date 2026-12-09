import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SegmentedControl } from './SegmentedControl';

const OPTIONS = [
  { value: 'imperial', label: 'ft · lb' },
  { value: 'metric', label: 'cm · kg' },
] as const;

describe('SegmentedControl', () => {
  it('is a radio group named by its label that reports the choice', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(
      <>
        <span id="units">Units</span>
        <SegmentedControl
          name="units"
          labelledBy="units"
          options={OPTIONS}
          value="imperial"
          onChange={handleChange}
        />
      </>,
    );

    expect(screen.getByRole('radiogroup', { name: 'Units' })).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'ft · lb' })).toBeChecked();

    await user.click(screen.getByText('cm · kg'));

    expect(handleChange).toHaveBeenCalledWith('metric');
  });
});
