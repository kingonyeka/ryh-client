import { render, screen } from '@testing-library/react';

import { PasswordStrength } from './PasswordStrength';

function rulesLine(password: string) {
  render(<PasswordStrength password={password} id="strength" />);
  return screen.getByText((_, element) => element?.id === 'strength');
}

describe('PasswordStrength', () => {
  it('lists the rules, none met, before anything is typed', () => {
    expect(rulesLine('')).toHaveTextContent(
      '8+ characters (not met) · a number (not met) · an uppercase letter (not met)',
    );
  });

  it('names the strength and marks the rules that are met', () => {
    expect(rulesLine('Password12')).toHaveTextContent(
      'Strong password · ✓ 8+ characters (met) · ✓ a number (met) · ✓ an uppercase letter (met)',
    );
  });

  it('shows partial progress for a weak password', () => {
    expect(rulesLine('abcdefg1')).toHaveTextContent(
      'Fair password · ✓ 8+ characters (met) · ✓ a number (met) · an uppercase letter (not met)',
    );
  });

  it('hides the tick marks and separators from screen readers', () => {
    const line = rulesLine('Password12');

    line.querySelectorAll('[aria-hidden="true"]').forEach((decoration) => {
      expect(decoration.textContent?.trim()).toMatch(/^[✓·]$/);
    });
  });
});
