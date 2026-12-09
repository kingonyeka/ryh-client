import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { RadioCard } from './RadioCard';

describe('RadioCard', () => {
  it('is a radio named by its title and description, selected by clicking the card', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(
      <RadioCard
        name="goal"
        value="energy"
        title="Have more energy"
        description="Feel lighter"
        media={<span>icon</span>}
        onChange={handleChange}
      />,
    );

    await user.click(screen.getByText('Feel lighter'));

    expect(screen.getByRole('radio', { name: /Have more energy/ })).toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
