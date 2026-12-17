import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { renderWithClient } from '@/test/render';

import { LANDING_FAQ } from '../../content/faq';

import { FaqSection } from './FaqSection';

describe('FaqSection', () => {
  it('opens with the first answer showing and the rest closed', () => {
    renderWithClient(<FaqSection entries={LANDING_FAQ} />);

    expect(
      screen.getByRole('heading', { level: 2, name: "Questions? We've got answers." }),
    ).toBeVisible();
    expect(screen.getByText(/The \$149 is credited/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Is this a diagnosis?' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
    expect(screen.getByText(/educational metabolic-weight profile/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Does insurance cover this?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
  });

  it('shows an answer when its question is chosen', async () => {
    const user = userEvent.setup();
    renderWithClient(<FaqSection entries={LANDING_FAQ} />);

    await user.click(screen.getByRole('button', { name: 'Will this replace my medication?' }));

    expect(screen.getByText(/works alongside the care you already have/)).toBeVisible();
    // One answer at a time (user): the first one has closed.
    expect(screen.getByRole('button', { name: 'Is this a diagnosis?' })).toHaveAttribute(
      'aria-expanded',
      'false',
    );
    expect(screen.queryByText(/educational metabolic-weight profile/)).not.toBeVisible();
  });

  it('copes with no questions', () => {
    renderWithClient(<FaqSection entries={[]} />);

    expect(screen.queryByRole('button')).toBeNull();
  });
});
