import { maskEmail } from './mask-email';

describe('maskEmail', () => {
  it('keeps the first letter and the domain', () => {
    expect(maskEmail('tolu.adebayo@mail.com')).toBe('t•••••@mail.com');
  });

  it('hides anything that is not an address', () => {
    expect(maskEmail('@mail.com')).toBe('•••••');
    expect(maskEmail('nobody')).toBe('•••••');
  });
});
