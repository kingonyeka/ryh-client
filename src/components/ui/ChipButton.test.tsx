import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ChipButton } from './ChipButton';

describe('ChipButton', () => {
  it('is a toggle button that reports whether it is selected', async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <>
        <ChipButton isSelected onClick={onClick}>
          All
        </ChipButton>
        <ChipButton isSelected={false}>Gut health</ChipButton>
      </>,
    );

    expect(screen.getByRole('button', { name: 'All' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Gut health' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    await user.click(screen.getByRole('button', { name: 'All' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
