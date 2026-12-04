import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SearchField } from './SearchField';

describe('SearchField', () => {
  it('is a labelled search box that reports what is typed', async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(<SearchField label="Search courses" placeholder="e.g. sugar" onChange={handleChange} />);

    const field = screen.getByRole('searchbox', { name: 'Search courses' });
    expect(field).toHaveAttribute('placeholder', 'e.g. sugar');
    await user.type(field, 'ab');
    expect(handleChange).toHaveBeenCalledTimes(2);
  });
});
