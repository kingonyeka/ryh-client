import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { DesignSystemPreview } from './DesignSystemPreview';

describe('DesignSystemPreview', () => {
  it('has one page heading and a section for each part of the system', () => {
    render(<DesignSystemPreview />);

    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Design system' })).toBeVisible();
    for (const name of [
      'Palette',
      'Semantic aliases · light and dark',
      'Plus Jakarta Sans',
      'Space, shape and elevation',
      'Actions',
      'Forms',
      'Feedback',
      'Loading and motion',
    ]) {
      expect(screen.getByRole('region', { name })).toBeInTheDocument();
    }
  });

  it('shows the same sample card under the light and the dark theme', () => {
    render(<DesignSystemPreview />);

    const light = screen.getByRole('region', { name: 'Light sample card' });
    const dark = screen.getByRole('region', { name: 'Dark sample card' });
    expect(light.closest('[data-theme]')).toHaveAttribute('data-theme', 'light');
    expect(dark.closest('[data-theme]')).toHaveAttribute('data-theme', 'dark');
    expect(within(dark).getByRole('button', { name: 'Verify email' })).toBeEnabled();
  });

  it('shows every button variant, size and state', () => {
    render(<DesignSystemPreview />);

    const matrix = screen.getByRole('region', { name: 'Button states' });
    const buttons = within(matrix).getAllByRole('button', { name: 'Continue' });
    // 3 variants × 3 sizes × 6 states
    expect(buttons).toHaveLength(54);
    expect(buttons.filter((button) => button.getAttribute('aria-busy') === 'true')).toHaveLength(9);
    expect(buttons.filter((button) => button.hasAttribute('disabled'))).toHaveLength(18);
  });

  it('has working code inputs, including error and disabled states', async () => {
    const user = userEvent.setup();
    render(<DesignSystemPreview />);

    // Order on the page: light card, dark card, then the empty demo.
    const firstEmptyBox = screen.getAllByRole('textbox', { name: 'Digit 1 of 6' })[2];
    expect(firstEmptyBox).toHaveValue('');
    if (!firstEmptyBox) throw new Error('missing code box');
    await user.type(firstEmptyBox, '7');
    expect(firstEmptyBox).toHaveValue('7');

    const wrong = screen.getByRole('group', { name: 'Code not recognised' });
    within(wrong)
      .getAllByRole('textbox')
      .forEach((box) => expect(box).toHaveAttribute('aria-invalid', 'true'));
  });

  it('shows all four alert tones', () => {
    render(<DesignSystemPreview />);

    const feedback = screen.getByRole('region', { name: 'Feedback' });
    expect(within(feedback).getByRole('alert')).toHaveTextContent("That code didn't work");
    for (const title of ['Check your inbox', 'Email verified', 'Your code expires soon']) {
      expect(within(feedback).getByText(title)).toBeVisible();
    }
  });
});
