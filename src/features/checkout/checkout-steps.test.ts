import { getCheckoutSteps } from './checkout-steps';

describe('getCheckoutSteps', () => {
  it('starts the profile at "Consultation"', () => {
    expect(getCheckoutSteps('/assessment/profile', null)).toEqual({
      steps: ['Consultation', 'Time', 'Details', 'Payment'],
      currentIndex: 0,
    });
  });

  it('labels the first booking step by where the visitor came from', () => {
    expect(getCheckoutSteps('/book/time', 'profile')).toEqual({
      steps: ['Consultation', 'Time', 'Details', 'Payment'],
      currentIndex: 1,
    });
    expect(getCheckoutSteps('/book/time', null)?.steps[0]).toBe('Choose');
    expect(getCheckoutSteps('/book', 'somewhere-else')?.steps[0]).toBe('Choose');
  });

  it.each([
    ['/book', 0],
    ['/book/details', 2],
    ['/book/payment', 3],
    ['/checkout/complete', 3],
    ['/checkout/cancelled', 3],
  ])('puts %s on step %i', (pathname, index) => {
    expect(getCheckoutSteps(pathname, null)?.currentIndex).toBe(index);
  });

  it('uses the program steps for enrollment, all done once enrolled', () => {
    expect(getCheckoutSteps('/enroll/cohort', 'profile')).toEqual({
      steps: ['Choose', 'Cohort', 'Details', 'Payment'],
      currentIndex: 1,
    });
    expect(getCheckoutSteps('/enroll/payment', null)?.currentIndex).toBe(3);
    expect(getCheckoutSteps('/enroll/confirmed', null)?.currentIndex).toBe(4);
  });

  it('has no steps for other pages', () => {
    expect(getCheckoutSteps('/assessment', null)).toBeNull();
  });
});
