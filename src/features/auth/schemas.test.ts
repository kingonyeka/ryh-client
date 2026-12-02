import { loginSchema, signInLinkSchema } from './schemas';

describe('loginSchema', () => {
  it('accepts an email, any typed password and the remember-me choice', () => {
    expect(
      loginSchema.parse({ email: ' test@example.com ', password: 'x', rememberMe: false }),
    ).toEqual({ email: 'test@example.com', password: 'x', rememberMe: false });
  });

  it('asks for a password when it is empty', () => {
    const result = loginSchema.safeParse({
      email: 'test@example.com',
      password: '',
      rememberMe: true,
    });

    expect(result.success).toBe(false);
    expect(result.error?.issues[0]?.message).toBe('Enter your password.');
  });
});

describe('signInLinkSchema', () => {
  it('needs only a valid email', () => {
    expect(signInLinkSchema.parse({ email: 'test@example.com' })).toEqual({
      email: 'test@example.com',
    });
    expect(signInLinkSchema.safeParse({ email: 'nope' }).success).toBe(false);
  });
});
