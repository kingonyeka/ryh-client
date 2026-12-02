import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { MouseEvent } from 'react';

import { ButtonLink } from './ButtonLink';

describe('ButtonLink', () => {
  it('is a link to its destination, not a button', () => {
    render(<ButtonLink href="/signup">Sign up</ButtonLink>);

    expect(screen.getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('runs its click handler', async () => {
    const user = userEvent.setup();
    // jsdom can't navigate, so the handler also cancels the navigation.
    const handleClick = jest.fn((event: MouseEvent) => event.preventDefault());
    render(
      <ButtonLink href="/home" variant="secondary" size="md" isFullWidth onClick={handleClick}>
        Go to my dashboard
      </ButtonLink>,
    );

    await user.click(screen.getByRole('link', { name: 'Go to my dashboard' }));

    expect(handleClick).toHaveBeenCalledTimes(1);
  });
});
