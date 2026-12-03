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

// The weakest score that still shows something, for a password that contains the email.
const WEAK_SCORE = 1;

type StrengthOptions = {
  /** The member's email: when given, the password must not contain it (the API's rule). */
  email?: string;
};

function containsEmail(password: string, email: string) {
  return email !== '' && password.toLowerCase().includes(email.toLowerCase());
}

export function meetsPasswordRules(password: string, { email }: StrengthOptions = {}) {
  return (
    PASSWORD_RULES.every((rule) => rule.test(password)) &&
    (email === undefined || !containsEmail(password, email))
  );
}

export function getPasswordStrength(password: string, { email }: StrengthOptions = {}) {
  const baseRules = PASSWORD_RULES.map(({ id, label, test }) => ({
    id: id as string,
    label: label as string,
    isMet: test(password),
  }));
  const baseMet = baseRules.filter((rule) => rule.isMet).length;
  const hasEmail = email !== undefined && password !== '' && containsEmail(password, email);
  const rules =
    email === undefined
      ? baseRules
      : [
          ...baseRules,
          { id: 'email', label: 'not your email', isMet: password !== '' && !hasEmail },
        ];
  const isStrong = rules.every((rule) => rule.isMet);
  const lengthBonus = isStrong && password.length >= PASSWORD_VERY_STRONG_LENGTH ? 1 : 0;
  // Anything typed counts for at least one segment, so "Weak" shows from the first character.
  // Containing the email always rates as weak, however long the password is.
  const score = password === '' ? 0 : hasEmail ? WEAK_SCORE : Math.max(1, baseMet + lengthBonus);

  return {
    rules,
    score,
    label: STRENGTH_LABELS[score] ?? /* istanbul ignore next -- score is 0–4, one label each */ '',
    isStrong,
  };
}
