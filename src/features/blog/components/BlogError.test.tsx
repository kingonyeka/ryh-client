import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { BLOG_INDEX } from '../content';

import { BlogError } from './BlogError';

describe('BlogError', () => {
  it('says what happened and tries again', async () => {
    const user = userEvent.setup();
    const onRetry = jest.fn();
    render(<BlogError copy={BLOG_INDEX.error} onRetry={onRetry} />);

    expect(screen.getByRole('alert')).toHaveTextContent('We couldn’t load the journal');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalled();
  });
});
