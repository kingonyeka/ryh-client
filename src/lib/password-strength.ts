const PASSWORD_MIN_LENGTH = 8;
// A password that meets every rule and is at least this long fills the 4th segment.
const PASSWORD_VERY_STRONG_LENGTH = 12;
export const STRENGTH_SEGMENTS = 4;

const PASSWORD_RULES = [
  {
    id: 'length',
    label: `${PASSWORD_MIN_LENGTH}+ characters`,
    test: (password: string) => password.length >= PASSWORD_MIN_LENGTH,
  },
  { id: 'number', label: 'a number', test: (password: string) => /\d/.test(password) },
  {
    id: 'uppercase',
    label: 'an uppercase letter',
    test: (password: string) => /[A-Z]/.test(password),
  },
] as const;

// Indexed by score (filled segments). Score 0 (nothing typed) has no label.
const STRENGTH_LABELS = [
  '',
  'Weak password',
  'Fair password',
  'Strong password',
  'Very strong password',
] as const;

export function meetsPasswordRules(password: string) {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}

export function getPasswordStrength(password: string) {
  const rules = PASSWORD_RULES.map(({ id, label, test }) => ({ id, label, isMet: test(password) }));
  const rulesMet = rules.filter((rule) => rule.isMet).length;
  const isStrong = rulesMet === PASSWORD_RULES.length;
  const lengthBonus = isStrong && password.length >= PASSWORD_VERY_STRONG_LENGTH ? 1 : 0;
  // Anything typed counts for at least one segment, so "Weak" shows from the first character.
  const score = password === '' ? 0 : Math.max(1, rulesMet + lengthBonus);

  return {
    rules,
    score,
    label: STRENGTH_LABELS[score] ?? /* istanbul ignore next -- score is 0–4, one label each */ '',
    isStrong,
  };
}
