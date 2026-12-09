import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { Radio } from './Radio';

describe('Radio', () => {
  it('is a native radio named by its label, chosen by clicking the label', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(
      <>
        <Radio name="answer" value="yes" label="Yes" onChange={handleChange} />
        <Radio name="answer" value="no" label="No" />
      </>,
    );

    await user.click(screen.getByText('Yes'));

    expect(screen.getByRole('radio', { name: 'Yes' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'No' })).not.toBeChecked();
    expect(handleChange).toHaveBeenCalledTimes(1);
  });
});
