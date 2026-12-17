import { nextStepOf, nextStepText } from './next-step';

const RESET = { offerSlug: '12-week-reset', reason: 'We agreed the Reset fits you.' };
const CREDIT = {
  id: 'cr-1',
  currency: 'NGN',
  remaining: 7_500_000,
  appliesTo: [{ slug: '12-week-reset' }],
  expiresAt: '2027-02-24T12:00:00Z',
};

describe('nextStepOf', () => {
  it('gives what Dr. Dieter recommended, with a credit toward it', () => {
    const step = nextStepOf({
      recommendation: RESET,
      credits: [CREDIT],
      isInProgram: false,
      currency: 'NGN',
    });

    expect(step).toMatchObject({ offer: '12-Week Metabolic Reset', href: '/coaching' });
    expect(nextStepText(step!)).toBe(
      'We agreed the Reset fits you. Your ₦75,000 credit comes off the price until Wed 24 Feb.',
    );
    expect(nextStepText({ ...step!, credit: { ...CREDIT, expiresAt: null } })).toMatch(/price\.$/);
    expect(nextStepText({ ...step!, credit: undefined })).toBe(RESET.reason);
  });

  it('leaves out a credit in another currency: checkout would not take it', () => {
    const step = nextStepOf({
      recommendation: RESET,
      credits: [CREDIT],
      isInProgram: false,
      currency: 'USD',
    });

    expect(step?.credit).toBeUndefined();
  });

  it("doesn't sell the program to someone in it", () => {
    expect(
      nextStepOf({ recommendation: RESET, credits: [], isInProgram: true, currency: 'NGN' }),
    ).toBeUndefined();
    expect(
      nextStepOf({
        recommendation: { offerSlug: 'complete-course', reason: '' },
        credits: undefined,
        isInProgram: true,
        currency: 'NGN',
      }),
    ).toMatchObject({ href: '/courses' });
  });

  it('has nothing when nothing was recommended, or it is something new', () => {
    const none = (offerSlug: string) =>
      nextStepOf({
        recommendation: { offerSlug, reason: '' },
        credits: [],
        isInProgram: false,
        currency: 'NGN',
      });

    expect(none('none')).toBeUndefined();
    expect(none('something-new')).toBeUndefined();
    expect(
      nextStepOf({ recommendation: null, credits: [], isInProgram: false, currency: 'NGN' }),
    ).toBeUndefined();
  });
});
