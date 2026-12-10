import { contactRequestSchema } from './contact-schema';

const VALID = {
  fullName: 'Jane Test',
  email: 'test@example.com',
  phone: '',
  requestType: 'program',
  message: 'Does the January cohort fit night shifts?',
  consent: true,
};

function errorsFor(values: Partial<Record<keyof typeof VALID, unknown>>) {
  const result = contactRequestSchema.safeParse({ ...VALID, ...values });
  return result.success ? {} : result.error.flatten().fieldErrors;
}

describe('contactRequestSchema', () => {
  it('accepts a complete request with the phone left empty', () => {
    expect(contactRequestSchema.parse(VALID)).toEqual(VALID);
  });

  it('needs a name, a valid email, a request type and consent', () => {
    expect(errorsFor({ fullName: ' ' }).fullName).toEqual(['Enter your name.']);
    expect(errorsFor({ fullName: 'J' }).fullName).toEqual(['Enter at least 2 characters.']);
    expect(errorsFor({ fullName: 'J'.repeat(101) }).fullName).toEqual([
      'Use 100 characters or fewer.',
    ]);
    expect(errorsFor({ email: 'jane' }).email?.[0]).toMatch(/valid email/);
    expect(errorsFor({ requestType: '' }).requestType).toEqual(['Choose a request type.']);
    expect(errorsFor({ consent: false }).consent?.[0]).toMatch(/Tick the box/);
  });

  it('takes US phone numbers as people type them', () => {
    ['(214) 555-0187', '214-555-0187', '+1 214 555 0187', '2145550187'].forEach((phone) =>
      expect(errorsFor({ phone })).toEqual({}),
    );
    expect(errorsFor({ phone: '555-01' }).phone?.[0]).toMatch(/US phone number/);
  });

  it('needs a message of 10 to 500 characters', () => {
    expect(errorsFor({ message: ' ' }).message).toEqual(['Tell us a little about your request.']);
    expect(errorsFor({ message: 'Too short' }).message).toEqual(['Use at least 10 characters.']);
    expect(errorsFor({ message: 'a'.repeat(500) })).toEqual({});
    expect(errorsFor({ message: 'a'.repeat(501) }).message).toEqual([
      'Use 500 characters or fewer.',
    ]);
  });
});
