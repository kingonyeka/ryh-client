import { getPasswordStrength, meetsPasswordRules } from './password-strength';

describe('getPasswordStrength', () => {
  it('shows no label and no segments before anything is typed', () => {
    expect(getPasswordStrength('')).toMatchObject({ score: 0, label: '', isStrong: false });
  });

  it.each([
    ['abc', 1, 'Weak password'],
    ['abcdefgh', 1, 'Weak password'],
    ['abcdefg1', 2, 'Fair password'],
    ['Password12', 3, 'Strong password'],
    ['Password1234', 4, 'Very strong password'],
    ['passwordpassword1', 2, 'Fair password'],
  ])('rates %p as %i segments (%s)', (password, score, label) => {
    expect(getPasswordStrength(password)).toMatchObject({ score, label });
  });

  it('reports each rule separately', () => {
    expect(getPasswordStrength('Abc').rules).toEqual([
      { id: 'length', label: '8+ characters', isMet: false },
      { id: 'number', label: 'a number', isMet: false },
      { id: 'uppercase', label: 'an uppercase letter', isMet: true },
    ]);
  });

  it('only counts as strong when every rule is met', () => {
    expect(getPasswordStrength('abcdefg1').isStrong).toBe(false);
    expect(getPasswordStrength('Abcdefg1').isStrong).toBe(true);
  });
});

describe('meetsPasswordRules', () => {
  it('needs 8+ characters, a number and an uppercase letter', () => {
    expect(meetsPasswordRules('Abcdefg1')).toBe(true);
    expect(meetsPasswordRules('Abcdef1')).toBe(false);
    expect(meetsPasswordRules('Abcdefgh')).toBe(false);
    expect(meetsPasswordRules('abcdefg1')).toBe(false);
  });
});

describe('the "not your email" rule', () => {
  const email = 'Test@Example.com';

  it('is only checked when an email is given', () => {
    expect(getPasswordStrength('Password12').rules.map((rule) => rule.id)).not.toContain('email');
    expect(getPasswordStrength('', { email }).rules.at(-1)).toEqual({
      id: 'email',
      label: 'not your email',
      isMet: false,
    });
  });

  it('passes a password without the email', () => {
    expect(getPasswordStrength('Password12', { email })).toMatchObject({
      score: 3,
      isStrong: true,
    });
    expect(meetsPasswordRules('Password12', { email })).toBe(true);
  });

  it('rates a password containing the email (any case) as weak and not acceptable', () => {
    const password = 'X1test@example.COM';

    expect(getPasswordStrength(password, { email })).toMatchObject({
      score: 1,
      label: 'Weak password',
      isStrong: false,
    });
    expect(meetsPasswordRules(password, { email })).toBe(false);
    // Without the email rule the same password is fine.
    expect(meetsPasswordRules(password)).toBe(true);
  });

  it('ignores an empty email', () => {
    expect(meetsPasswordRules('Password12', { email: '' })).toBe(true);
  });
});
