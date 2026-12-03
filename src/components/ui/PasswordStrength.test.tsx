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

describe('PasswordStrength checklist', () => {
  function renderChecklist(password: string) {
    render(
      <PasswordStrength
        variant="checklist"
        password={password}
        email="test@example.com"
        id="strength"
      />,
    );
    return screen.getByText((_, element) => element?.id === 'strength');
  }

  it('lists every rule, the email rule too, with nothing met before typing', () => {
    const checklist = renderChecklist('');

    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      '8+ characters (not met)',
      'A number (not met)',
      'An uppercase letter (not met)',
      'Not your email (not met)',
    ]);
    expect(checklist).not.toHaveTextContent('password');
  });

  it('names the strength on its own line and ticks the rules that are met', () => {
    const checklist = renderChecklist('Password12');

    expect(screen.getByText('Strong password')).toBeVisible();
    expect(checklist).toHaveTextContent('Not your email (met)');
    expect(screen.getAllByText('✓')).toHaveLength(4);
  });

  it('leaves "Not your email" unticked when the password contains it', () => {
    renderChecklist('Atest@example.com1');

    expect(screen.getByText('Weak password')).toBeVisible();
    expect(screen.getAllByRole('listitem').at(-1)).toHaveTextContent('Not your email (not met)');
  });
});
