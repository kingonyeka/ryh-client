import { maskEmail } from './mask-email';

describe('maskEmail', () => {
  it.each([
    ['tolu.adebayo@example.com', 't•••@example.com'],
    ['  test@example.com ', 't•••@example.com'],
    ['a@b.co', 'a•••@b.co'],
  ])('masks %p as %p', (email, masked) => {
    expect(maskEmail(email)).toBe(masked);
  });

  it.each(['', 'not-an-email', '@example.com'])('hides %p completely', (email) => {
    expect(maskEmail(email)).toBe('•••');
  });
});
