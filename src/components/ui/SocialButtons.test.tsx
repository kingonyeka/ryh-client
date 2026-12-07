import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { SocialButtons } from './SocialButtons';

describe('SocialButtons', () => {
  it.each(['Sign up', 'Continue'] as const)(
    'offers Google and Apple with "%s", announced as coming soon',
    (verb) => {
      render(<SocialButtons verb={verb} />);

      for (const provider of ['Google', 'Apple']) {
        const button = screen.getByRole('button', {
          name: `${verb} with ${provider} (coming soon)`,
        });
        expect(button).toBeVisible();
        expect(button).toHaveAttribute('aria-disabled', 'true');
      }
    },
  );

  it('does nothing when pressed and stays reachable by keyboard', async () => {
    const user = userEvent.setup();
    const handleSubmit = jest.fn((event: SubmitEvent) => event.preventDefault());
    render(
      <form onSubmit={(event) => handleSubmit(event.nativeEvent as SubmitEvent)}>
        <SocialButtons verb="Continue" />
      </form>,
    );

    await user.tab();
    expect(screen.getByRole('button', { name: /Continue with Google/ })).toHaveFocus();
    await user.keyboard('{Enter}');
    await user.click(screen.getByRole('button', { name: /Continue with Apple/ }));

    expect(handleSubmit).not.toHaveBeenCalled();
  });

  it('shows the working Google button in place of the coming-soon one when given', () => {
    render(<SocialButtons verb="Continue" google={<button type="button">Google</button>} />);

    expect(screen.getByRole('button', { name: 'Google' })).toBeVisible();
    expect(screen.queryByRole('button', { name: /Continue with Google/ })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Continue with Apple/ })).toBeVisible();
  });
});
