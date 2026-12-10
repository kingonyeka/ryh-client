const MASK = '•••••';

/** "t•••••@mail.com": only the first letter and the domain, so the address isn't shown in full. */
export function maskEmail(email: string) {
  const at = email.lastIndexOf('@');
  if (at < 1) return MASK;
  return `${email[0]}${MASK}${email.slice(at)}`;
}
