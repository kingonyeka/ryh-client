import { getCheckoutSteps } from './checkout-steps';

const params = (query = '') => new URLSearchParams(query);

describe('getCheckoutSteps', () => {
  it('starts the profile at "Consultation"', () => {
    expect(getCheckoutSteps('/assessment/profile', params())).toEqual({
      steps: ['Consultation', 'Time', 'Details', 'Payment'],
      currentIndex: 0,
    });
  });

  it('labels the first booking step by where the visitor came from', () => {
    expect(getCheckoutSteps('/book/time', params('from=profile'))).toEqual({
      steps: ['Consultation', 'Time', 'Details', 'Payment'],
      currentIndex: 1,
    });
    expect(getCheckoutSteps('/book/time', params())?.steps[0]).toBe('Choose');
    expect(getCheckoutSteps('/book', params('from=somewhere-else'))?.steps[0]).toBe('Choose');
  });

  it('follows the option picked on Choose', () => {
    expect(getCheckoutSteps('/book', params('option=fit'))?.steps).toEqual([
      'Choose',
      'Time',
      'Details',
      'Payment',
    ]);
    expect(getCheckoutSteps('/book', params('option=reset'))?.steps).toEqual([
      'Choose',
      'Cohort',
      'Details',
      'Payment',
    ]);
    expect(getCheckoutSteps('/book', params('option=masterclass'))).toEqual({
      steps: ['Choose', 'Details', 'Payment'],
      currentIndex: 0,
    });
    // Only Choose reads the option.
    expect(getCheckoutSteps('/book/time', params('option=course'))?.steps[1]).toBe('Time');
  });

  it.each([
    ['/book', 0],
    ['/book/details', 2],
    ['/book/payment', 3],
    ['/checkout/complete', 3],
    ['/checkout/cancelled', 3],
  ])('puts %s on step %i', (pathname, index) => {
    expect(getCheckoutSteps(pathname, params())?.currentIndex).toBe(index);
  });

  it('uses the program steps for enrollment, all done once enrolled', () => {
    expect(getCheckoutSteps('/enroll/cohort', params('from=profile'))).toEqual({
      steps: ['Choose', 'Cohort', 'Details', 'Payment'],
      currentIndex: 1,
    });
    // The safety check has its own header, without steps.
    expect(getCheckoutSteps('/enroll/check', params())).toBeNull();
    expect(getCheckoutSteps('/enroll/payment', params())?.currentIndex).toBe(3);
    expect(getCheckoutSteps('/enroll/confirmed', params())?.currentIndex).toBe(4);
  });

  it('has no steps for other pages', () => {
    expect(getCheckoutSteps('/assessment', params())).toBeNull();
  });
});
