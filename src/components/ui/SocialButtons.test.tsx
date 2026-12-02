import { render, screen } from '@testing-library/react';

import { SocialButtons } from './SocialButtons';

describe('SocialButtons', () => {
  it.each(['Sign up', 'Continue'] as const)('offers Google and Apple with "%s"', (verb) => {
    render(<SocialButtons verb={verb} />);

    expect(screen.getByRole('button', { name: `${verb} with Google` })).toBeVisible();
    expect(screen.getByRole('button', { name: `${verb} with Apple` })).toBeVisible();
  });
});
